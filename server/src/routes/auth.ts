import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import prisma from '../db/client.js';
import { hashPassword, comparePassword } from '../lib/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../lib/jwt.js';
import { validate } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth.js';
import { createLogger } from '../lib/logger.js';

const logger = createLogger({ module: 'auth' });

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 15 * 60 * 1000, // 15 минут для access_token
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней для refresh_token
};

// Shared response schema for user info
const userResponseSchema = {
  type: 'object' as const,
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string' },
    createdAt: { type: 'string', format: 'date-time' },
  },
  required: ['id', 'name', 'email', 'createdAt'],
};

const loginResponseSchema = {
  type: 'object' as const,
  properties: {
    user: userResponseSchema,
  },
  required: ['user'],
};

const registerBodySchema = {
  type: 'object' as const,
  properties: {
    name: { type: 'string', minLength: 1, description: 'User display name' },
    email: { type: 'string', format: 'email', description: 'Email address' },
    password: { type: 'string', minLength: 8, description: 'Password (min 8 characters)' },
  },
  required: ['name', 'email', 'password'],
};

const loginBodySchema = {
  type: 'object' as const,
  properties: {
    email: { type: 'string', format: 'email', description: 'Email address' },
    password: { type: 'string', minLength: 8, description: 'Password (min 8 characters)' },
  },
  required: ['email', 'password'],
};

export async function registerAuthRoutes(fastify: FastifyInstance) {
  await fastify.register(async (router) => {

    // ----------------------------------------------------------------
    // POST /auth/register — Регистрация нового пользователя
    // ----------------------------------------------------------------
    router.post(
      '/register',
      {
        preHandler: validate(registerSchema, 'body'),
        schema: {
          tags: ['Authentication'],
          summary: 'Регистрация нового пользователя',
          description: 'Создаёт нового пользователя и возвращает JWT токены в cookies (access_token и refresh_token).',
          body: registerBodySchema,
          response: {
            201: {
              ...loginResponseSchema,
              description: 'Пользователь успешно зарегистрирован. Токены установлены в cookies.',
            },
            409: {
              type: 'object' as const,
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
              description: 'Email уже зарегистрирован.',
            },
            422: {
              type: 'object' as const,
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                errors: {
                  type: 'array',
                  items: { type: 'object' },
                },
              },
              description: 'Ошибка валидации входных данных.',
            },
          },
        },
      },
      async (request, reply) => {
        const { name, email, password } = request.body as { name: string; email: string; password: string };

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          const error = new Error('Email already registered') as Error & {
            code?: string;
            statusCode?: number;
          };
          error.code = 'CONFLICT';
          error.statusCode = 409;
          throw error;
        }

        const passwordHash = await hashPassword(password);
        const user = await prisma.user.create({
          data: { name, email, passwordHash },
        });

        logger.info({ userId: user.id }, 'User registered');

        const accessToken = generateAccessToken({ userId: user.id, name: user.name });
        const refreshToken = generateRefreshToken({ userId: user.id });

        reply.setCookie('access_token', accessToken, cookieOptions);
        reply.setCookie('refresh_token', refreshToken, refreshCookieOptions);

        return reply.code(201).send({
          user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
        });
      },
    );

    // ----------------------------------------------------------------
    // POST /auth/login — Вход в систему
    // ----------------------------------------------------------------
    router.post(
      '/login',
      {
        preHandler: validate(loginSchema, 'body'),
        schema: {
          tags: ['Authentication'],
          summary: 'Вход в систему',
          description: 'Аутентифицирует пользователя по email и паролю. Устанавливает JWT токены в cookies.',
          body: loginBodySchema,
          response: {
            200: {
              ...loginResponseSchema,
              description: 'Успешный вход. Токены установлены в cookies.',
            },
            401: {
              type: 'object' as const,
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
              description: 'Неверный email или пароль.',
            },
            422: {
              type: 'object' as const,
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                errors: {
                  type: 'array',
                  items: { type: 'object' },
                },
              },
              description: 'Ошибка валидации входных данных.',
            },
          },
        },
      },
      async (request, reply) => {
        const { email, password } = request.body as { email: string; password: string };

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          const error = new Error('Invalid credentials') as Error & {
            code?: string;
            statusCode?: number;
          };
          error.code = 'UNAUTHORIZED';
          error.statusCode = 401;
          throw error;
        }

        const isValid = await comparePassword(password, user.passwordHash);
        if (!isValid) {
          const error = new Error('Invalid credentials') as Error & {
            code?: string;
            statusCode?: number;
          };
          error.code = 'UNAUTHORIZED';
          error.statusCode = 401;
          throw error;
        }

        logger.info({ userId: user.id }, 'User logged in');

        const accessToken = generateAccessToken({ userId: user.id, name: user.name });
        const refreshToken = generateRefreshToken({ userId: user.id });

        reply.setCookie('access_token', accessToken, cookieOptions);
        reply.setCookie('refresh_token', refreshToken, refreshCookieOptions);

        return {
          user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
        };
      },
    );

    // ----------------------------------------------------------------
    // POST /auth/refresh — Обновление access токена
    // ----------------------------------------------------------------
    router.post('/refresh', {
      schema: {
        tags: ['Authentication'],
        summary: 'Обновление access токена',
        description: 'Выдаёт новый access_token и refresh_token на основе существующего refresh_token из cookies.',
        response: {
          200: {
            ...loginResponseSchema,
            description: 'Токены успешно обновлены.',
          },
          401: {
            type: 'object' as const,
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
            description: 'Refresh token отсутствует или недействителен.',
          },
        },
      },
    }, async (request, reply) => {
      const refreshTokenCookie = request.cookies?.refresh_token;

      if (!refreshTokenCookie) {
        const error = new Error('Refresh token is required') as Error & {
          code?: string;
          statusCode?: number;
        };
        error.code = 'UNAUTHORIZED';
        error.statusCode = 401;
        throw error;
      }

      const payload = verifyRefreshToken(refreshTokenCookie);

      const user = await prisma.user.findUnique({ where: { id: payload.userId } });
      if (!user) {
        const error = new Error('User not found') as Error & {
          code?: string;
          statusCode?: number;
        };
        error.code = 'UNAUTHORIZED';
        error.statusCode = 401;
        throw error;
      }

      const accessToken = generateAccessToken({ userId: user.id, name: user.name });
      const refreshToken = generateRefreshToken({ userId: user.id });

      reply.setCookie('access_token', accessToken, cookieOptions);
      reply.setCookie('refresh_token', refreshToken, refreshCookieOptions);

      return {
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
      };
    });

    // ----------------------------------------------------------------
    // POST /auth/logout — Выход из системы
    // ----------------------------------------------------------------
    router.post('/logout', {
      schema: {
        tags: ['Authentication'],
        summary: 'Выход из системы',
        description: 'Очищает cookies с JWT токенами.',
        response: {
          200: {
            type: 'object' as const,
            properties: {
              ok: { type: 'boolean' },
            },
            description: 'Успешный выход. Cookies очищены.',
          },
        },
      },
    }, async (_request, reply) => {
      reply.clearCookie('access_token', cookieOptions);
      reply.clearCookie('refresh_token', refreshCookieOptions);
      return { ok: true };
    });

    // ----------------------------------------------------------------
    // GET /auth/me — Получить текущего пользователя
    // ----------------------------------------------------------------
    router.get('/me', {
      preHandler: authMiddleware,
      schema: {
        tags: ['Authentication'],
        summary: 'Получить данные текущего пользователя',
        description: 'Возвращает информацию об аутентифицированном пользователе.',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            ...loginResponseSchema,
            description: 'Данные текущего пользователя.',
          },
          401: {
            type: 'object' as const,
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
            description: 'Пользователь не аутентифицирован.',
          },
          404: {
            type: 'object' as const,
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
            description: 'Пользователь не найден в базе данных.',
          },
        },
      },
    }, async (request) => {
      const userId = request.user?.userId;
      if (!userId) {
        const error = new Error('Not authenticated') as Error & {
          code?: string;
          statusCode?: number;
        };
        error.code = 'UNAUTHORIZED';
        error.statusCode = 401;
        throw error;
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        const error = new Error('User not found') as Error & {
          code?: string;
          statusCode?: number;
        };
        error.code = 'NOT_FOUND';
        error.statusCode = 404;
        throw error;
      }

      return {
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
      };
    });
  }, { prefix: '/auth' });
}
