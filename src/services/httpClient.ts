export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/$/,
    ''
  ) || 'http://127.0.0.1:5000';

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

interface ApiErrorResponse {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface RequestOptions {
  params?: QueryParams;
  headers?: HeadersInit;
  fallbackErrorMessage?: string;
}

export interface IHttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T>(path: string, options?: RequestOptions): Promise<T>;
}

export class HttpClient implements IHttpClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  private buildUrl(path: string, params?: QueryParams): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    if (!params) return `${this.baseUrl}${normalizedPath}`;

    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (
        value === undefined ||
        value === '' ||
        value === 'ALL'
      ) {
        continue;
      }
      search.set(key, String(value));
    }

    const query = search.toString();
    return `${this.baseUrl}${normalizedPath}${query ? `?${query}` : ''}`;
  }

  private getStoredAccessToken(): string | null {
    try {
      const raw =
        window.sessionStorage.getItem('dojo_2_0_auth_session') ??
        window.localStorage.getItem('dojo_2_0_auth_session');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { accessToken?: string };
      return parsed?.accessToken ?? null;
    } catch {
      return null;
    }
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    const url = this.buildUrl(path, options?.params);
    const token = this.getStoredAccessToken();

    const isFormData =
      typeof FormData !== 'undefined' && body instanceof FormData;

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options?.headers ?? {}),
        },
        credentials: 'include',
        ...(body !== undefined
          ? { body: isFormData ? (body as FormData) : JSON.stringify(body) }
          : {}),
      });
    } catch {
      throw new Error(
        'Cannot reach the server. Please make sure the backend is running.'
      );
    }

    let parsed: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
    try {
      parsed = await response.json();
    } catch {
      // Non-JSON response
    }

    if (!response.ok || !parsed || !parsed.success) {
      const message =
        parsed && !parsed.success && parsed.error?.message
          ? parsed.error.message
          : (options?.fallbackErrorMessage ??
            'Request failed. Please try again.');
      throw new Error(message);
    }

    return parsed.data;
  }

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, body, options);
  }

  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', path, body, options);
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', path, body, options);
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }
}
