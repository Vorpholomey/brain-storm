import { FastifyInstance, FastifyRequest } from 'fastify';
import { verifyAccessToken } from '../lib/jwt.js';
import { createLogger } from '../lib/logger.js';

const logger = createLogger({ module: 'auth-middleware' });

declare module 'fastify' {
  interface FastifyRequest {
    user?: { userId: string; name?: string };
  }
}

export async function authMiddleware(request: FastifyRequest) {
  const token = request.cookies?.access_token;

  if (!token) {
    logger.warn(
      {
        url: request.url,
        method: request.method,
        cookies: Object.keys(request.cookies || {}),
        hasCookies: !!request.cookies,
        cookieHeader: request.headers.cookie ? 'present' : 'missing',
      },
      'Access token missing from cookies'
    );
    const error = new Error('Access token is required') as Error & {
      code?: string;
      statusCode?: number;
    };
    error.code = 'UNAUTHORIZED';
    error.statusCode = 401;
    throw error;
  }

  try {
    const payload = verifyAccessToken(token);
    request.user = { userId: payload.userId, name: payload.name };
    logger.debug(
      { userId: payload.userId, url: request.url },
      'Token verified successfully'
    );
  } catch (error: any) {
    logger.warn(
      {
        url: request.url,
        method: request.method,
        tokenLength: token?.length,
        tokenSnippet: token ? `${token.slice(0, 20)}...${token.slice(-20)}` : 'null',
        jwtErrorName: error?.name,
        jwtErrorMessage: error?.message,
        isExpired: error?.name === 'TokenExpiredError',
        isInvalid: error?.name === 'JsonWebTokenError',
      },
      'Token verification failed'
    );
    const err = new Error('Invalid or expired access token') as Error & {
      code?: string;
      statusCode?: number;
    };
    err.code = 'UNAUTHORIZED';
    err.statusCode = 401;
    throw err;
  }
}

export function registerAuth(fastify: FastifyInstance) {
  fastify.addHook('onRequest', authMiddleware);
}
