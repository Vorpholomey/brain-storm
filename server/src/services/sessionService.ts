import prisma from '../db/client.js';
import { AppError } from '../middleware/errorHandler.js';
import { createLogger } from '../lib/logger.js';

const logger = createLogger({ module: 'sessionService' });

export interface SessionConfig {
  voteLimit: number;
  finalistsCount: number;
  discussionDurationMin?: number;
  votingDurationMin?: number;
  refinementDurationMin?: number;
  perStageDeadlines?: {
    discussion: string;
    voting: string;
    refinement: string;
  };
}

export type SessionMode = 'QUICK' | 'TEAM' | 'ASYNC' | 'PERSONAL';

const VALID_MODES: SessionMode[] = ['QUICK', 'TEAM', 'ASYNC', 'PERSONAL'];

function validateConfig(config: SessionConfig) {
  if (config.voteLimit < 1 || config.voteLimit > 10) {
    throw new AppError('voteLimit must be between 1 and 10', 'VALIDATION_ERROR', 400);
  }
  if (config.finalistsCount < 1 || config.finalistsCount > 10) {
    throw new AppError('finalistsCount must be between 1 and 10', 'VALIDATION_ERROR', 400);
  }
  // Для синхронных режимы длительности обязательны; для ASYNC могут быть опущены (используются perStageDeadlines)
  const hasDurations =
    (config.discussionDurationMin ?? 0) > 0 ||
    (config.votingDurationMin ?? 0) > 0 ||
    (config.refinementDurationMin ?? 0) > 0;
  const hasDeadlines = config.perStageDeadlines && Object.keys(config.perStageDeadlines).length > 0;
  if (!hasDurations && !hasDeadlines) {
    throw new AppError(
      'Provide either stage durations or perStageDeadlines',
      'VALIDATION_ERROR',
      400
    );
  }
}

export async function createSession(
  organizerId: string,
  topic: string,
  mode: SessionMode,
  config: SessionConfig
) {
  if (!VALID_MODES.includes(mode)) {
    throw new AppError(`Invalid session mode: ${mode}`, 'VALIDATION_ERROR', 400);
  }

  validateConfig(config);

  // Вычисляем stageDeadline для первого этапа (DISCUSSION)
  let stageDeadline: Date | null = null;

  if (mode === 'ASYNC') {
    // Для ASYNC: используем абсолютные дедлайны из perStageDeadlines
    const deadlines = config.perStageDeadlines;
    if (deadlines?.discussion) {
      stageDeadline = new Date(deadlines.discussion);
    }
    // Если нет perStageDeadlines для discussion — оставляем null (бесконечный режим)
  } else {
    // Для синхронных режимов (QUICK, TEAM, PERSONAL): относительный дедлайн
    const duration = config.discussionDurationMin || 30;
    stageDeadline = new Date(Date.now() + duration * 60 * 1000);
  }

  const session = await prisma.session.create({
    data: {
      organizerId,
      topic,
      mode,
      config: config as any,
      stageDeadline,
      currentStage: 'DISCUSSION',
    },
  });

  // Добавляем организатора как участника с ролью ORGANIZER
  await prisma.sessionMember.create({
    data: {
      sessionId: session.id,
      userId: organizerId,
      role: 'ORGANIZER',
    },
  });

  logger.info({ sessionId: session.id, organizerId }, 'Session created');

  return session;
}

export async function getSessionsForUser(userId: string) {
  const members = await prisma.sessionMember.findMany({
    where: { userId },
    include: { session: true },
  });

  return members.map((m) => ({
    ...m.session,
    memberRole: m.role,
    joinedAt: m.joinedAt.toISOString(),
  }));
}

interface SessionWithMembership {
  session: any;
  memberRole: string;
  joinedAt: string;
  ideas: any[];
  votes: any[];
  members: any[];
}

export async function getSessionWithMembership(
  sessionId: string,
  userId: string
): Promise<SessionWithMembership | null> {
  const member = await prisma.sessionMember.findUnique({
    where: {
      sessionId_userId: { sessionId, userId },
    },
    include: {
      session: {
        include: {
          ideas: {
            include: {
              author: { select: { id: true, name: true, email: true } },
              votes: { include: { user: { select: { id: true, name: true, email: true } } } },
              comments: { include: { user: { select: { id: true, name: true, email: true } } } },
            },
          },
          members: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      },
    },
  });

  if (!member) {
    return null;
  }

  return {
    session: member.session,
    memberRole: member.role,
    joinedAt: member.joinedAt.toISOString(),
    ideas: member.session.ideas,
    votes: member.session.ideas.flatMap((idea: any) => idea.votes),
    members: member.session.members,
  };
}

export async function joinSession(sessionId: string, userId: string) {
  // Проверяем, не является ли пользователь уже участником
  const existing = await prisma.sessionMember.findUnique({
    where: {
      sessionId_userId: { sessionId, userId },
    },
  });

  if (existing) {
    logger.info({ sessionId, userId }, 'User already a member');
    return existing;
  }

  // Проверяем, что сессия существует
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) {
    throw new AppError('Session not found', 'NOT_FOUND', 404);
  }

  const member = await prisma.sessionMember.create({
    data: {
      sessionId,
      userId,
      role: 'PARTICIPANT',
    },
  });

  logger.info({ sessionId, userId }, 'User joined session');

  return member;
}

export async function startSession(sessionId: string, userId: string) {
  const member = await prisma.sessionMember.findUnique({
    where: {
      sessionId_userId: { sessionId, userId },
    },
    include: { session: true },
  });

  if (!member) {
    throw new AppError('Not a member of this session', 'FORBIDDEN', 403);
  }

  if (member.role !== 'ORGANIZER') {
    throw new AppError('Only the organizer can start the session', 'FORBIDDEN', 403);
  }

  const session = member.session;
  const config = session.config as unknown as SessionConfig;

  // Вычисляем deadline для первого этапа (DISCUSSION)
  const duration = config.discussionDurationMin || 30;
  const stageDeadline = new Date(Date.now() + duration * 60 * 1000);

  const updated = await prisma.session.update({
    where: { id: sessionId },
    data: {
      currentStage: 'DISCUSSION',
      stageDeadline,
    },
  });

  logger.info({ sessionId, userId }, 'Session started by organizer');

  return updated;
}
