import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Загружаем корневой .env проекта
// При запуске из server/: process.cwd() = /project/server
// Корень проекта: path.resolve(process.cwd(), '..')
const rootEnvPath = path.resolve(process.cwd(), '..', '.env');
dotenv.config({ path: rootEnvPath });

import Fastify from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import { registerErrorHandler } from './middleware/errorHandler.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerSessionRoutes } from './routes/sessions.js';
import { registerIdeaRoutes } from './routes/ideas.js';
import { registerWebSocket } from './ws/socket.js';
import { checkAndAdvanceExpiredStages } from './services/stageMachine.js';
import { createLogger } from './lib/logger.js';

const logger = createLogger({ module: 'server' });

async function bootstrap() {
  const fastify = Fastify({
    logger: false,
  });

  // Кастомный JSON парсер с детальной обработкой ошибок для диагностики
  fastify.addContentTypeParser('application/json', { parseAs: 'string', bodyLimit: 1_000_000 }, (request, rawBody, done) => {
     const body = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
 
     // Пустое тело — вернём null вместо ошибки
     if (!body || body.trim() === '') {
       return done(null, null);
     }
 
     try {
       const parsed = JSON.parse(body);
       return done(null, parsed);
     } catch (parseError: any) {
       // Детальная диагностика ошибки парсинга JSON
       const position = parseError.message.match(/position\s+(\d+)/i)?.[1];
       logger.error(
         {
           method: request.method,
           url: request.url,
           rawBody: body.substring(0, 500), // Логировать первые 500 символов
           bodyLength: body.length,
           parseError: parseError.message,
           position: position ? Number(position) : undefined,
           errorAroundPosition: position
             ? `...${body.substring(Math.max(0, Number(position) - 50), Number(position) + 50)}...`
             : undefined,
         },
         'JSON parse failed in custom parser'
       );
 
       const error: any = new Error(
         `Невалидный JSON в теле запроса: ${parseError.message}. ` +
         (position ? `Ошибка на позиции ${position}.` : '')
       );
       error.code = 'FST_ERR_CTP_INVALID_JSON_BODY';
       error.statusCode = 400;
       return done(error, null);
     }
   });

  await fastify.register(fastifyCors, {
    origin: /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
    credentials: true,
  });
  await fastify.register(fastifyCookie);

  // Swagger
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Brain Storm API',
        description: 'API для системы мозговых штурмов — управление сессиями, идеями, голосованием.',
        version: '1.0.0',
      },
      tags: [
        { name: 'Authentication', description: 'Регистрация, вход, выход, обновление токенов.' },
        { name: 'Sessions', description: 'Создание, запуск, управление сессиями мозгового штурма.' },
        { name: 'Ideas', description: 'CRUD операций с идеями, комментариями, структурированием через LLM.' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'apiKey',
            in: 'cookie',
            name: 'access_token',
          },
        },
      },
      servers: [
        { url: 'http://localhost:3000', description: 'Local development' },
      ],
    },
  });
  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/api-docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
      defaultModelsExpandDepth: -1,
    },
    staticCSP: true,
  });

  registerErrorHandler(fastify);

  // REST маршруты
  await registerAuthRoutes(fastify);
  await registerSessionRoutes(fastify);
  await registerIdeaRoutes(fastify);

  // WebSocket
  await registerWebSocket(fastify);

  const port = Number(process.env.SERVER_PORT) ?? 3000;

  try {
    await fastify.listen({ port, host: '0.0.0.0' });
    logger.info({ port }, 'Server started');
  } catch (error) {
    logger.fatal({ err: error }, 'Server failed to start');
    process.exit(1);
  }

  // Таймер автоматического перехода по истечении дедлайна (каждые 30 сек)
  const stageTimer = setInterval(() => {
    checkAndAdvanceExpiredStages().catch((error) => {
      logger.error({ err: error }, 'Stage timer error');
    });
  }, 30_000);

  // Предотвращаем утечку памяти при graceful shutdown
  process.on('SIGTERM', () => {
    clearInterval(stageTimer);
  });
  process.on('SIGINT', () => {
    clearInterval(stageTimer);
  });
}

bootstrap();
