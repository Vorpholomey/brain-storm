import { FastifyInstance, FastifyError, FastifyRequest } from 'fastify';
import { createLogger } from '../lib/logger.js';

const logger = createLogger({ module: 'errorHandler' });

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function registerErrorHandler(fastify: FastifyInstance) {
  // Логирование всех ошибок парсинга тела запроса для диагностики
  fastify.addHook('onRequest', async (request: FastifyRequest) => {
    const contentType = request.headers['content-type'];
    const method = request.method;
    const url = request.url;

    // Логируем запросы с JSON content-type для отслеживания проблем
    if (contentType && typeof contentType === 'string' && contentType.includes('application/json')) {
      logger.debug(
        { method, url, contentType, contentLength: request.headers['content-length'] },
        'Incoming JSON request'
      );
    }
  });

  fastify.setErrorHandler(
    (error: FastifyError & { code?: string; statusCode?: number }, request: FastifyRequest, reply) => {
      const code = error.code ?? 'INTERNAL_ERROR';
      const message = error.message ?? 'Internal server error';
      let statusCode = error.statusCode ?? 500;

      // Детальная диагностика ошибок парсинга JSON
      if (code === 'FST_ERR_CTP_INVALID_JSON_BODY' || code === 'FST_ERR_CTP_JSON_INVALID_BODY') {
        logger.error(
          {
            code,
            message,
            method: request.method,
            url: request.url,
            contentType: request.headers['content-type'],
            contentLength: request.headers['content-length'],
            rawError: error.stack,
          },
          'JSON parse error detected: FST_ERR_CTP_INVALID_JSON_BODY'
        );
        // Fastify устанавливает statusCode для этой ошибки
        statusCode = error.statusCode || 400;
        return reply.status(statusCode).send({
          error: {
            code: 'INVALID_JSON_BODY',
            message: 'Тело запроса содержит невалидный JSON. Проверьте формат данных.',
            details: message,
          },
        });
      }

      // Логируем все ошибки с деталями запроса
      logger.error(
        {
          err: error,
          code,
          statusCode,
          method: request.method,
          url: request.url,
          contentType: request.headers['content-type'],
        },
        'Request error'
      );

      return reply.status(statusCode).send({
        error: { code, message },
      });
    }
  );
}
