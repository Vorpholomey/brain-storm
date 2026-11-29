import type { User } from '@/types';

const BASE_URL = '/api';

interface ApiUser {
  id: string;
  email: string;
  createdAt: string;
}

function mapUser(u: ApiUser): User {
  return { id: u.id, email: u.email, createdAt: u.createdAt };
}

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

// ----------------------------------------------------------------
// Refresh token
// ----------------------------------------------------------------

export async function refreshToken(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!response.ok) {
      return false;
    }
    // Новые токены сохранены в cookie автоматически сервером.
    return true;
  } catch {
    return false;
  }
}

// ----------------------------------------------------------------
// Callback при истощении токенов (устанавливается из AuthContext)
// ----------------------------------------------------------------

let _onTokenExpired: (() => void) | null = null;

export function setOnTokenExpired(callback: () => void) {
  _onTokenExpired = callback;
}

export function clearOnTokenExpired() {
  _onTokenExpired = null;
}

// ----------------------------------------------------------------
// apiFetch — обёртка над fetch с автоматическим рефрэшем при 401
// ----------------------------------------------------------------

// Флаг и очередь ожидающих запросов — предотвращают параллельные рефрэши
let isRefreshing = false;
let refreshSubscribers: Array<{
  resolve: (value: boolean) => void;
  method: string;
  url: string;
  options?: RequestInit;
}> = [];

function processRefreshQueue(success: boolean) {
  const subscribers = refreshSubscribers;
  refreshSubscribers = [];
  subscribers.forEach((sub) => {
    sub.resolve(success);
  });
}

export async function apiFetch(
  url: string,
  options?: RequestInit,
): Promise<Response> {
  const response = await fetch(url, {
    ...options,
    credentials: 'include',
  });

  // Если получили 401 — попробуем обновить токен и повторить запрос
  if (response.status === 401 && !url.includes('/auth/refresh')) {
    if (isRefreshing) {
      // Другой запрос уже обновляет токен — ждём результата
      const success = await new Promise<boolean>((resolve) => {
        refreshSubscribers.push({
          resolve,
          method: options?.method ?? 'GET',
          url,
          options,
        });
      });
      if (success) {
        // Повторяем оригинальный запрос
        return fetch(url, {
          ...options,
          credentials: 'include',
        });
      }
      // Рефреш провалился — вызываем logout
      if (_onTokenExpired) {
        _onTokenExpired();
      }
      return response;
    }

    isRefreshing = true;

    const success = await refreshToken();

    if (success) {
      processRefreshQueue(true);
      isRefreshing = false;
      // Повторяем оригинальный запрос
      return fetch(url, {
        ...options,
        credentials: 'include',
      });
    }

    // Рефреш провалился — logout
    processRefreshQueue(false);
    isRefreshing = false;
    if (_onTokenExpired) {
      _onTokenExpired();
    }
    return response;
  }

  return response;
}

// ----------------------------------------------------------------
// Public API functions
// ----------------------------------------------------------------

export async function register(email: string, password: string, name?: string): Promise<{ user: User }> {
  const body: Record<string, string> = { email, password };
  if (name) body.name = name;

  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await handleResponse<{ user: ApiUser }>(response);
  return { user: mapUser(data.user) };
}

export async function login(email: string, password: string): Promise<{ user: User }> {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });
  const data = await handleResponse<{ user: ApiUser }>(response);
  return { user: mapUser(data.user) };
}

export async function logout(): Promise<void> {
  const response = await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  await handleResponse(response);
}

export async function getMe(): Promise<{ user: User }> {
  const response = await fetch(`${BASE_URL}/auth/me`, {
    credentials: 'include',
  });
  const data = await handleResponse<{ user: ApiUser }>(response);
  return { user: mapUser(data.user) };
}
