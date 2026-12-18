import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createLogger } from '../lib/logger.js';
import {
  createSession,
  getSessionsForUser,
  getSessionWithMembership,
  joinSession,
  startSession,
} from '../services/sessionService.js';
import { advanceStage } from '../services/stageMachine.js';

const logger = createLogger({ module: 'sessions' });

const createSessionSchema = z.object({
  topic: z.string().min(1).max(200),
  mode: z.enum(['QUICK', 'TEAM', 'ASYNC', 'PERSONAL']),
  config: z.object({
    voteLimit: z.number().int().min(1).max(10),
    finalistsCount: z.number().int().min(1).max(10),
    discussionDurationMin: z.number().int().positive(),
    votingDurationMin: z.number().int().positive(),
    refinementDurationMin: z.number().int().positive(),
    perStageDeadlines: z.object({
      discussion: z.string(),
      voting: z.string(),
      refinement: z.string(),
    }).optional(),
  }),
});

const sessionIdSchema = z.object({
  id: z.string().min(1),
});

const advanceStageBodySchema = z
  .object({
    targetStage: z
      .enum(['DISCUSSION', 'VOTING_ROUND_1', 'REFINEMENT', 'FINAL_VOTE', 'COMPLETED'])
      .optional(),
  })
  .optional();

export async function registerSessionRoutes(fastify: FastifyInstance) {
  await fastify.register(async (router) => {
    // Все маршруты сессий требуют аутентификации
    router.addHook('onRequest', authMiddleware);

    const sessionPrefix = '/sessions';

    // POST /sessions — Создание сессии
    router.post(
      sessionPrefix,
      {
        preHandler: validate(createSessionSchema, 'body'),
        schema: {
          tags: ['Sessions'],
          summary: 'Создание сессии',
          description: 'Создаёт новую сессию мозгового штурма с указанными параметрами. Организатором становится текущий пользователь.',
          security: [{ bearerAuth: [] }],
          body: {
            type: 'object',
            properties: {
              topic: { type: 'string', minLength: 1, maxLength: 200, description: 'Тема сессии' },
              mode: { type: 'string', enum: ['QUICK', 'TEAM', 'ASYNC', 'PERSONAL'], description: 'Режим сессии' },
              config: {
                type: 'object',
                properties: {
                  voteLimit: { type: 'integer', minimum: 1, maximum: 10, description: 'Лимит голосов на пользователя' },
                  finalistsCount: { type: 'integer', minimum: 1, maximum: 10, description: 'Количество финалистов' },
                  discussionDurationMin: { type: 'integer', minimum: 1, description: 'Длительность обсуждения (мин)' },
                  votingDurationMin: { type: 'integer', minimum: 1, description: 'Длительность голосования (мин)' },
                  refinementDurationMin: { type: 'integer', minimum: 1, description: 'Длительность доработки (мин)' },
                },
                required: ['voteLimit', 'finalistsCount', 'discussionDurationMin', 'votingDurationMin', 'refinementDurationMin'],
              },
            },
            required: ['topic', 'mode', 'config'],
          },
          response: {
            201: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                organizerId: { type: 'string' },
                topic: { type: 'string' },
                mode: { type: 'string' },
                config: { type: 'object' },
                currentStage: { type: 'string' },
                stageDeadline: { type: 'string', format: 'date-time', nullable: true },
                status: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
              },
              description: 'Сессия успешно создана.',
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            422: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' }, errors: { type: 'array', items: { type: 'object' } } },
              description: 'Ошибка валидации.'
            },
          },
        },
      },
      async (request, _reply) => {
        const userId = request.user!.userId;
        const { topic, mode, config } = request.body as {
          topic: string;
          mode: string;
          config: Record<string, unknown>;
        };

        const session = await createSession(userId, topic, mode as any, config as any);

        logger.info({ sessionId: session.id, userId }, 'Session created via REST');

        return {
          id: session.id,
          organizerId: session.organizerId,
          topic: session.topic,
          mode: session.mode,
          config: session.config,
          currentStage: session.currentStage,
          stageDeadline: session.stageDeadline?.toISOString() ?? null,
          status: session.status,
          createdAt: session.createdAt.toISOString(),
        };
      }
    );

    // GET /sessions — Список сессий пользователя
    router.get(sessionPrefix, {
      schema: {
        tags: ['Sessions'],
        summary: 'Список сессий пользователя',
        description: 'Возвращает все сессии, к которым принадлежит текущий пользователь.',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                organizerId: { type: 'string' },
                topic: { type: 'string' },
                mode: { type: 'string' },
                config: { type: 'object' },
                currentStage: { type: 'string' },
                stageDeadline: { type: 'string', format: 'date-time', nullable: true },
                status: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
            description: 'Массив сессий пользователя.',
          },
          401: {
            type: 'object',
            properties: { code: { type: 'string' }, message: { type: 'string' } },
            description: 'Не аутентифицирован.'
          },
        },
      },
    }, async (request) => {
      const userId = request.user!.userId;

      const sessions = await getSessionsForUser(userId);

      return sessions;
    });

    // GET /sessions/:id — Детали сессии
    router.get(
      `${sessionPrefix}/:id`,
      {
        preHandler: validate(sessionIdSchema, 'params'),
        schema: {
          tags: ['Sessions'],
          summary: 'Детали сессии',
          description: 'Возвращает полную информацию о сессии: настройки, идеи, участников. Пользователь должен быть участником сессии.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID сессии' },
            },
            required: ['id'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                session: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    organizerId: { type: 'string' },
                    topic: { type: 'string' },
                    mode: { type: 'string' },
                    config: { type: 'object' },
                    currentStage: { type: 'string' },
                    stageDeadline: { type: 'string', format: 'date-time', nullable: true },
                    status: { type: 'string' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                  },
                },
                memberRole: { type: 'string' },
                joinedAt: { type: 'string', format: 'date-time' },
                ideas: { type: 'array', items: { type: 'object', additionalProperties: true } },
                members: { type: 'array', items: { type: 'object', additionalProperties: true } },
              },
              description: 'Полные данные сессии с идеями и участниками.',
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не найдена или пользователь не является участником.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };

        const result = await getSessionWithMembership(id, userId);

        // Debug logging
        if (!result) {
          const error = new Error('Session not found or you are not a member') as Error & {
            code?: string;
            statusCode?: number;
          };
          error.code = 'NOT_FOUND';
          error.statusCode = 404;
          throw error;
        }

        const response = {
          session: {
            id: result.session.id,
            organizerId: result.session.organizerId,
            topic: result.session.topic,
            mode: result.session.mode,
            config: result.session.config,
            currentStage: result.session.currentStage,
            stageDeadline: result.session.stageDeadline?.toISOString() ?? null,
            status: result.session.status,
            createdAt: result.session.createdAt.toISOString(),
            updatedAt: result.session.updatedAt.toISOString(),
          },
          memberRole: result.memberRole,
          joinedAt: result.joinedAt,
          ideas: result.ideas.map((idea: any) => {
            const mapped = {
              id: idea.id,
              title: idea.title,
              content: idea.content,
              status: idea.status,
              authorId: idea.authorId,
              author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
              createdAt: idea.createdAt.toISOString(),
              votes: (idea.votes || []).map((v: any) => ({
                id: v.id,
                userId: v.userId,
                user: v.user ? { id: v.user.id, name: v.user.name, email: v.user.email } : undefined,
                createdAt: v.createdAt.toISOString(),
              })),
            };
            return mapped;
          }),
          members: result.members.map((m: any) => ({
            id: m.id,
            userId: m.userId,
            user: m.user ? { id: m.user.id, name: m.user.name, email: m.user.email } : undefined,
            role: m.role,
            joinedAt: m.joinedAt.toISOString(),
          })),
        };
        return response;
      }
    );

    // GET /sessions/:id/state — Лёгкое состояние сессии (совместимо с WebSocket-пейлоадом)
    router.get(
      `${sessionPrefix}/:id/state`,
      {
        preHandler: validate(sessionIdSchema, 'params'),
        schema: {
          tags: ['Sessions'],
          summary: 'Состояние сессии',
          description: 'Возвращает лёгкое состояние сессии (этап, дедлайн, идеи, участники). Совместимо с WebSocket-пейлоадом.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID сессии' },
            },
            required: ['id'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                currentStage: { type: 'string' },
                stageDeadline: { type: 'string', format: 'date-time', nullable: true },
                status: { type: 'string' },
                ideas: { type: 'array', items: { type: 'object', additionalProperties: true } },
                members: { type: 'array', items: { type: 'object', additionalProperties: true } },
                onlineUsers: { type: 'array', items: { type: 'string' } },
              },
              description: 'Текущее состояние сессии.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не найдена или пользователь не является участником.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };

        const result = await getSessionWithMembership(id, userId);

        if (!result) {
          const error = new Error('Session not found or you are not a member') as Error & {
            code?: string;
            statusCode?: number;
          };
          error.code = 'NOT_FOUND';
          error.statusCode = 404;
          throw error;
        }

        return {
          id: result.session.id,
          currentStage: result.session.currentStage,
          stageDeadline: result.session.stageDeadline?.toISOString() ?? null,
          status: result.session.status,
          ideas: result.ideas.map((idea: any) => ({
            id: idea.id,
            sessionId: idea.sessionId,
            authorId: idea.authorId,
            author: idea.author
              ? { id: idea.author.id, name: idea.author.name, email: idea.author.email }
              : undefined,
            title: idea.title,
            content: idea.content,
            status: idea.status,
            createdAt: idea.createdAt.toISOString(),
            votes: idea.votes.map((v: any) => ({
              id: v.id,
              ideaId: v.ideaId,
              userId: v.userId,
              user: v.user ? { id: v.user.id, name: v.user.name, email: v.user.email } : undefined,
              createdAt: v.createdAt.toISOString(),
            })),
            comments: idea.comments.map((c: any) => ({
              id: c.id,
              text: c.text,
              userId: c.userId,
              user: c.user ? { id: c.user.id, name: c.user.name, email: c.user.email } : undefined,
              createdAt: c.createdAt.toISOString(),
            })),
          })),
          members: result.members.map((m: any) => ({
            id: m.id,
            sessionId: m.sessionId,
            userId: m.userId,
            user: { id: m.user.id, name: m.user.name, email: m.user.email },
            role: m.role,
            joinedAt: m.joinedAt.toISOString(),
          })),
          onlineUsers: [] as string[],
        };
      }
    );

    // POST /sessions/:id/join — Присоединиться к сессии
    router.post(
      `${sessionPrefix}/:id/join`,
      {
        preHandler: validate(sessionIdSchema, 'params'),
        schema: {
          tags: ['Sessions'],
          summary: 'Присоединиться к сессии',
          description: 'Добавляет текущего пользователя в участники сессии.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID сессии' },
            },
            required: ['id'],
          },
          response: {
            201: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                sessionId: { type: 'string' },
                userId: { type: 'string' },
                role: { type: 'string' },
                joinedAt: { type: 'string', format: 'date-time' },
              },
              description: 'Пользователь успешно присоединился к сессии.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не найдена.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };

        const member = await joinSession(id, userId);

        return {
          id: member.id,
          sessionId: member.sessionId,
          userId: member.userId,
          role: member.role,
          joinedAt: member.joinedAt.toISOString(),
        };
      }
    );

    // POST /sessions/:id/start — Запустить сессию (только организатор)
    router.post(
      `${sessionPrefix}/:id/start`,
      {
        preHandler: validate(sessionIdSchema, 'params'),
        schema: {
          tags: ['Sessions'],
          summary: 'Запустить сессию',
          description: 'Запускает сессию мозгового штурма. Доступно только организатору. Переводит сессию в этап DISCUSSION.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID сессии' },
            },
            required: ['id'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                currentStage: { type: 'string' },
                stageDeadline: { type: 'string', format: 'date-time', nullable: true },
                updatedAt: { type: 'string', format: 'date-time' },
              },
              description: 'Сессия успешно запущена.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            403: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Только организатор может запустить сессию.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не найдена.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };

        const session = await startSession(id, userId);

        return {
          id: session.id,
          currentStage: session.currentStage,
          stageDeadline: session.stageDeadline?.toISOString() ?? null,
          updatedAt: session.updatedAt.toISOString(),
        };
      }
    );

    // POST /sessions/:id/advance — Перейти к следующему этапу (только организатор)
    router.post(
      `${sessionPrefix}/:id/advance`,
      {
        preHandler: [
          validate(sessionIdSchema, 'params'),
          validate(advanceStageBodySchema, 'body'),
        ],
        schema: {
          tags: ['Sessions'],
          summary: 'Перейти к следующему этапу',
          description: 'Переводит сессию к следующему этапу (или к указанному targetStage). Доступно только организатору.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID сессии' },
            },
            required: ['id'],
          },
          body: {
            type: 'object',
            properties: {
              targetStage: {
                type: 'string',
                enum: ['DISCUSSION', 'VOTING_ROUND_1', 'REFINEMENT', 'FINAL_VOTE', 'COMPLETED'],
                description: 'Целевой этап (опционально, по умолчанию следующий)'
              },
            },
          },
          response: {
            200: {
              type: 'object',
              properties: {
                currentStage: { type: 'string' },
                stageDeadline: { type: 'string', format: 'date-time', nullable: true },
              },
              description: 'Этап успешно изменён.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            403: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Только организатор может менять этапы.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не найдена.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };
        const body = request.body as { targetStage?: string };

        const result = await advanceStage(id, userId, body?.targetStage);

        return {
          currentStage: result.currentStage,
          stageDeadline: result.stageDeadline?.toISOString() ?? null,
        };
      }
    );
  });
}
