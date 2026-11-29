import type {
  SessionConfig,
  SessionMode,
  SessionListItem,
  CreateSessionResponse,
  SessionDetailsResponse,
} from '@/types';
import { apiFetch } from '@/api/auth';

const BASE_URL = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      message = body.message || message;
    } catch {
      // не JSON
    }
    const error = new Error(message) as Error & { status: number };
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export interface CreateSessionPayload {
  topic: string;
  mode: SessionMode;
  config: SessionConfig;
  startDate?: string;
  startTime?: string;
}

export async function getSessionList(): Promise<SessionListItem[]> {
  const response = await apiFetch(`${BASE_URL}/sessions`);
  return handleResponse<SessionListItem[]>(response);
}

export async function createSession(
  payload: CreateSessionPayload,
): Promise<CreateSessionResponse> {
  const response = await apiFetch(`${BASE_URL}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<CreateSessionResponse>(response);
}

/**
 * Получить детали сессии (с участниками и идеями).
 * GET /api/sessions/:id
 */
export async function getSessionDetails(
  id: string,
): Promise<SessionDetailsResponse> {
  const response = await apiFetch(`${BASE_URL}/sessions/${id}`);
  return handleResponse<SessionDetailsResponse>(response);
}

/**
 * Дублировать сессию с теми же настройками.
 * Реализация: GET /api/sessions/:id + POST /api/sessions
 */
export async function duplicateSession(
  id: string,
): Promise<CreateSessionResponse> {
  const details = await getSessionDetails(id);
  const { session } = details;
  return createSession({
    topic: session.topic,
    mode: session.mode,
    config: session.config,
  });
}

/**
 * Присоединиться к сессии по ссылке (как приглашённый участник).
 * POST /api/sessions/:id/join
 * Идемпотентен: если пользователь уже участник, возвращает существующую запись.
 */
export async function joinSession(id: string): Promise<{
  role: string;
  joinedAt: string;
}> {
  const response = await apiFetch(`${BASE_URL}/sessions/${id}/join`, {
    method: 'POST',
  });
  return handleResponse<{ role: string; joinedAt: string }>(response);
}
