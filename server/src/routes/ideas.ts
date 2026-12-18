import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createLogger } from '../lib/logger.js';
import {
  createIdea,
  updateIdea,
  selectIdea,
  addComment,
  structureFromChat,
  getIdeasForSession,
  getIdeaWithComments,
} from '../services/ideaService.js';
import { broadcastToRoom } from '../ws/rooms.js';

const logger = createLogger({ module: 'ideas' });

// ========================================
// Zod схемы валидации
// ========================================

const createIdeaSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  sessionId: z.string().min(1),
});

const updateIdeaSchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    content: z.string().min(1).max(5000).optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: 'At least one field (title or content) must be provided'
  });

const commentSchema = z.object({
  text: z.string().min(1).max(1000),
});

const structureFromChatSchema = z.object({
  sessionId: z.string().min(1),
  chatText: z.string().min(1),
});

const ideaIdSchema = z.object({
  id: z.string().min(1),
});

// ========================================
// Регистрация маршрутов
// ========================================

export async function registerIdeaRoutes(fastify: FastifyInstance) {
  await fastify.register(async (router) => {
    // Все маршруты идей требуют аутентификации
    router.addHook('onRequest', authMiddleware);

    const prefix = '/ideas';

    // POST /ideas — Создание идеи (только в стадии DISCUSSION)
    router.post(
      prefix,
      {
        preHandler: validate(createIdeaSchema, 'body'),
        schema: {
          tags: ['Ideas'],
          summary: 'Создание идеи',
          description: 'Создаёт новую идею в сессии. Доступно только на этапе DISCUSSION.',
          security: [{ bearerAuth: [] }],
          body: {
            type: 'object',
            properties: {
              title: { type: 'string', minLength: 1, maxLength: 200, description: 'Заголовок идеи' },
              content: { type: 'string', minLength: 1, maxLength: 5000, description: 'Содержание идеи' },
              sessionId: { type: 'string', description: 'ID сессии' },
            },
            required: ['title', 'content', 'sessionId'],
          },
          response: {
            201: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                author: { type: 'object', nullable: true },
                sessionId: { type: 'string' },
                status: { type: 'string' },
                selectedAt: { type: 'string', format: 'date-time', nullable: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
              description: 'Идея успешно создана.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            403: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Сессия не на этапе DISCUSSION или пользователь не участник.'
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
        const { title, content, sessionId } = request.body as {
          title: string;
          content: string;
          sessionId: string;
        };

        const idea = await createIdea(sessionId, userId, title, content);

        // Broadcast new idea to all connected WebSocket clients in the session
        broadcastToRoom(sessionId, {
          type: 'idea_created',
          payload: {
            idea: {
              id: idea.id,
              title: idea.title,
              content: idea.content,
              status: idea.status,
              authorId: idea.authorId,
              author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
              createdAt: idea.createdAt.toISOString(),
              votes: [],
            },
          },
        });

        logger.info({ ideaId: idea.id, userId }, 'Idea created via REST');

        return {
          id: idea.id,
          title: idea.title,
          content: idea.content,
          authorId: idea.authorId,
          author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
          sessionId: idea.sessionId,
          status: idea.status,
          selectedAt: idea.selectedAt?.toISOString() ?? null,
          createdAt: idea.createdAt.toISOString(),
          updatedAt: idea.updatedAt.toISOString(),
        };
      }
    );

    // GET /ideas?sessionId=... — Список идей сессии
    router.get(`${prefix}`, {
      schema: {
        tags: ['Ideas'],
        summary: 'Список идей сессии',
        description: 'Возвращает все идеи указанной сессии с голосами и комментариями.',
        security: [{ bearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            sessionId: { type: 'string', description: 'ID сессии' },
          },
          required: ['sessionId'],
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                author: { type: 'object', nullable: true },
                sessionId: { type: 'string' },
                status: { type: 'string' },
                selectedAt: { type: 'string', format: 'date-time', nullable: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                votes: { type: 'array', items: { type: 'object', additionalProperties: true } },
                comments: { type: 'array', items: { type: 'object', additionalProperties: true } },
              },
            },
            description: 'Массив идей сессии.'
          },
          400: {
            type: 'object',
            properties: { code: { type: 'string' }, message: { type: 'string' } },
            description: 'Параметр sessionId обязателен.'
          },
          401: {
            type: 'object',
            properties: { code: { type: 'string' }, message: { type: 'string' } },
            description: 'Не аутентифицирован.'
          },
        },
      },
    }, async (request) => {
      const { sessionId } = request.query as { sessionId?: string };

      if (!sessionId) {
        const error = new Error('sessionId query parameter is required') as Error & {
          code?: string;
          statusCode?: number;
        };
        error.code = 'VALIDATION_ERROR';
        error.statusCode = 400;
        throw error;
      }

      const ideas = await getIdeasForSession(sessionId);

      return ideas.map((idea: any) => ({
        id: idea.id,
        title: idea.title,
        content: idea.content,
        authorId: idea.authorId,
        author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
        sessionId: idea.sessionId,
        status: idea.status,
        selectedAt: idea.selectedAt?.toISOString() ?? null,
        createdAt: idea.createdAt.toISOString(),
        updatedAt: idea.updatedAt.toISOString(),
        votes: (idea.votes || []).map((v: any) => ({
          id: v.id,
          userId: v.userId,
          user: v.user ? { id: v.user.id, name: v.user.name, email: v.user.email } : undefined,
          createdAt: v.createdAt.toISOString(),
        })),
        comments: (idea.comments || []).map((c: any) => ({
          id: c.id,
          text: c.text,
          userId: c.userId,
          user: c.user ? { id: c.user.id, name: c.user.name, email: c.user.email } : undefined,
          createdAt: c.createdAt.toISOString(),
        })),
      }));
    });

    // GET /ideas/:id — Детали идеи с комментариями
    router.get(
      `${prefix}/:id`,
      {
        preHandler: validate(ideaIdSchema, 'params'),
        schema: {
          tags: ['Ideas'],
          summary: 'Детали идеи',
          description: 'Возвращает информацию об идее с комментариями.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID идеи' },
            },
            required: ['id'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                author: { type: 'object', nullable: true },
                sessionId: { type: 'string' },
                status: { type: 'string' },
                selectedAt: { type: 'string', format: 'date-time', nullable: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                comments: { type: 'array', items: { type: 'object', additionalProperties: true } },
              },
              description: 'Данные идеи с комментариями.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Идея не найдена.'
            },
          },
        },
      },
      async (request) => {
        const { id } = request.params as { id: string };

        const idea = await getIdeaWithComments(id);

        return {
          id: idea.id,
          title: idea.title,
          content: idea.content,
          authorId: idea.authorId,
          author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
          sessionId: idea.sessionId,
          status: idea.status,
          selectedAt: idea.selectedAt?.toISOString() ?? null,
          createdAt: idea.createdAt.toISOString(),
          updatedAt: idea.updatedAt.toISOString(),
          comments: (idea.comments || []).map((c: any) => ({
            id: c.id,
            text: c.text,
            userId: c.userId,
            user: c.user ? { id: c.user.id, name: c.user.name, email: c.user.email } : undefined,
            createdAt: c.createdAt.toISOString(),
          })),
        };
      }
    );

    // PATCH /ideas/:id — Обновление идеи (только автор или организатор, в стадии REFINEMENT)
    router.patch(
      `${prefix}/:id`,
      {
        preHandler: [
          validate(ideaIdSchema, 'params'),
          validate(updateIdeaSchema, 'body'),
        ],
        schema: {
          tags: ['Ideas'],
          summary: 'Обновление идеи',
          description: 'Обновляет заголовок и/или содержание идеи. Доступно только автору или организатору на этапе REFINEMENT.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID идеи' },
            },
            required: ['id'],
          },
          body: {
            type: 'object',
            properties: {
              title: { type: 'string', minLength: 1, maxLength: 200, description: 'Новый заголовок' },
              content: { type: 'string', minLength: 1, maxLength: 5000, description: 'Новое содержание' },
            },
            description: 'Минимум одно поле (title или content) должно быть указано.'
          },
          response: {
            200: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                author: { type: 'object', nullable: true },
                sessionId: { type: 'string' },
                status: { type: 'string' },
                selectedAt: { type: 'string', format: 'date-time', nullable: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
              description: 'Идея успешно обновлена.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            403: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Нет прав на редактирование или неверный этап сессии.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Идея не найдена.'
            },
            422: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' }, errors: { type: 'array', items: { type: 'object' } } },
              description: 'Ошибка валидации.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };
        const { title, content } = request.body as {
          title?: string;
          content?: string;
        };

        const idea = await updateIdea(id, userId, { title, content });

        logger.info({ ideaId: id, userId }, 'Idea updated via REST');

        return {
          id: idea.id,
          title: idea.title,
          content: idea.content,
          authorId: idea.authorId,
          author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
          sessionId: idea.sessionId,
          status: idea.status,
          selectedAt: idea.selectedAt?.toISOString() ?? null,
          createdAt: idea.createdAt.toISOString(),
          updatedAt: idea.updatedAt.toISOString(),
        };
      }
    );

    // POST /ideas/:id/select — Выбор идеи (только владелец сессии, режим PERSONAL)
    router.post(
      `${prefix}/:id/select`,
      {
        preHandler: validate(ideaIdSchema, 'params'),
        schema: {
          tags: ['Ideas'],
          summary: 'Выбор идеи',
          description: 'Выбирает идею как финалиста. Доступно только владельцу сессии в режиме PERSONAL.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID идеи' },
            },
            required: ['id'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                author: { type: 'object', nullable: true },
                sessionId: { type: 'string' },
                status: { type: 'string' },
                selectedAt: { type: 'string', format: 'date-time', nullable: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
              description: 'Идея успешно выбрана.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            403: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Нет прав на выбор идеи.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Идея не найдена.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };

        const idea = await selectIdea(id, userId);

        logger.info({ ideaId: id, userId }, 'Idea selected via REST');

        return {
          id: idea.id,
          title: idea.title,
          content: idea.content,
          authorId: idea.authorId,
          author: idea.author ? { id: idea.author.id, name: idea.author.name, email: idea.author.email } : undefined,
          sessionId: idea.sessionId,
          status: idea.status,
          selectedAt: idea.selectedAt?.toISOString() ?? null,
          createdAt: idea.createdAt.toISOString(),
          updatedAt: idea.updatedAt.toISOString(),
        };
      }
    );

    // POST /ideas/:id/comments — Добавление комментария к идее
    router.post(
      `${prefix}/:id/comments`,
      {
        preHandler: [
          validate(ideaIdSchema, 'params'),
          validate(commentSchema, 'body'),
        ],
        schema: {
          tags: ['Ideas'],
          summary: 'Добавление комментария',
          description: 'Добавляет комментарий к идее.',
          security: [{ bearerAuth: [] }],
          params: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID идеи' },
            },
            required: ['id'],
          },
          body: {
            type: 'object',
            properties: {
              text: { type: 'string', minLength: 1, maxLength: 1000, description: 'Текст комментария' },
            },
            required: ['text'],
          },
          response: {
            201: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                text: { type: 'string' },
                userId: { type: 'string' },
                user: { type: 'object' },
                ideaId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
              },
              description: 'Комментарий успешно добавлен.'
            },
            401: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Не аутентифицирован.'
            },
            404: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Идея не найдена.'
            },
            422: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' }, errors: { type: 'array', items: { type: 'object' } } },
              description: 'Ошибка валидации.'
            },
          },
        },
      },
      async (request) => {
        const userId = request.user!.userId;
        const { id } = request.params as { id: string };
        const { text } = request.body as { text: string };

        const comment = await addComment(id, userId, text);

        logger.info({ commentId: comment.id, ideaId: id, userId }, 'Comment added via REST');

        return {
          id: comment.id,
          text: comment.text,
          userId: comment.userId,
          user: comment.user ? { id: comment.user.id, name: comment.user.name, email: comment.user.email } : undefined,
          ideaId: comment.ideaId,
          createdAt: comment.createdAt.toISOString(),
        };
      }
    );

    // POST /ideas/from-chat — Структурирование идеи из текста чата через LLM
    router.post(
      `${prefix}/from-chat`,
      {
        preHandler: validate(structureFromChatSchema, 'body'),
        schema: {
          tags: ['Ideas'],
          summary: 'Структурирование идеи из чата',
          description: 'Отправляет текст чата в LLM для автоматического структурирования в заголовок и содержание идеи.',
          security: [{ bearerAuth: [] }],
          body: {
            type: 'object',
            properties: {
              sessionId: { type: 'string', description: 'ID сессии' },
              chatText: { type: 'string', minLength: 1, description: 'Текст чата для структурирования' },
            },
            required: ['sessionId', 'chatText'],
          },
          response: {
            200: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                content: { type: 'string' },
              },
              description: 'Структурированная идея (title и content).'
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
            500: {
              type: 'object',
              properties: { code: { type: 'string' }, message: { type: 'string' } },
              description: 'Ошибка при вызове LLM.'
            },
          },
        },
      },
      async (request) => {
        const { chatText } = request.body as { sessionId: string; chatText: string };

        const result = await structureFromChat(chatText);

        logger.info({ chatTextLength: chatText.length }, 'Idea structured from chat via REST');

        return result;
      }
    );
  });
}
