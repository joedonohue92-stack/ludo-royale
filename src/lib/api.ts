import { t } from '../i18n';

export const TOKEN_STORAGE_KEY = 'ludo_royale_token';
const TOKEN_KEY = TOKEN_STORAGE_KEY;

export class ApiError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** New id for one checkout attempt. The server grants each id only once. */
export function newRequestId(): string {
  try {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // Old browsers fall through to random bytes.
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function savedToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Storage can be blocked in private mode. The session still works for this tab.
  }
}

export function clearSavedToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be blocked in private mode.
  }
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const token = savedToken();
  let response: Response;
  try {
    response = await fetch(path, {
      ...rest,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'x-session-token': token } : {}),
        ...(headers ?? {})
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('Cannot reach the game server. Check your connection and try again.', 0);
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!response.ok) {
    // Known server messages are translated here; other text stays as the server sent it.
    const message = typeof data.error === 'string' ? t(data.error) : t('Something went wrong. Please try again.');
    const code = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(message, response.status, code);
  }
  return data as T;
}
