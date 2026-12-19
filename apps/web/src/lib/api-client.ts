import type { ApiError, AuthSession } from '@hotel-asset/contracts';

const BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

type SessionListener = (session: AuthSession | null) => void;

let accessToken: string | null = null;
let refreshInFlight: Promise<AuthSession | null> | null = null;
const listeners = new Set<SessionListener>();

/** Lets the auth provider react to token refreshes and forced sign-outs. */
export function onSessionChange(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setSession(session: AuthSession | null): void {
  accessToken = session?.accessToken ?? null;
  listeners.forEach((listener) => listener(session));
}

async function parseError(response: Response): Promise<ApiRequestError> {
  const body = (await response.json().catch(() => null)) as Partial<ApiError> | null;
  return new ApiRequestError(
    response.status,
    body?.code ?? 'UNKNOWN',
    body?.message ?? response.statusText,
    body?.details,
  );
}

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Single-flight refresh: concurrent 401s share one `/auth/refresh` call. */
export function refreshSession(): Promise<AuthSession | null> {
  refreshInFlight ??= (async () => {
    try {
      const response = await send('POST', '/auth/refresh');
      if (!response.ok) {
        setSession(null);
        return null;
      }
      const session = (await response.json()) as AuthSession;
      setSession(session);
      return session;
    } catch {
      setSession(null);
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response = await send(method, path, body);
  if (response.status === 401 && accessToken) {
    const session = await refreshSession();
    if (session) response = await send(method, path, body);
  }
  if (!response.ok) throw await parseError(response);
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: (path: string) => request<void>('DELETE', path),
};

export async function login(username: string, password: string): Promise<AuthSession> {
  const response = await send('POST', '/auth/login', { username, password });
  if (!response.ok) throw await parseError(response);
  const session = (await response.json()) as AuthSession;
  setSession(session);
  return session;
}

export async function logout(): Promise<void> {
  await send('POST', '/auth/logout').catch(() => undefined);
  setSession(null);
}
