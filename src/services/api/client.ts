export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

interface AuthBridge {
  getToken: () => string | undefined;
  onUnauthorized: () => void;
}

// Injected by the app layer, so this service does not depend on any store.
let auth: AuthBridge = { getToken: () => undefined, onUnauthorized: () => {} };

export function configureApiAuth(bridge: AuthBridge) {
  auth = bridge;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', params = {}, body, signal } = options;

  const url = new URL(`/api${path}`, window.location.origin);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }

  const token = auth.getToken();
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    // A late 401 from an older session must not sign out the current one.
    if (response.status === 401 && token && token === auth.getToken()) auth.onUnauthorized();

    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(response.status, payload?.message ?? 'Something went wrong', payload);
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}
