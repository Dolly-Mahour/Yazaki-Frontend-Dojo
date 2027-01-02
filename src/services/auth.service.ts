import type { IHttpClient } from './httpClient';

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: string;
  email?: string | null;
  employeeCode?: string | null;
  lcEmplId?: string | null;
  department?: string | null;
  plant?: string | null;
  region?: string | null;
  isActive?: boolean;
}

export interface LoginResponseData {
  accessToken: string;
  tokenType?: string;
  user: AuthUser;
}

export class AuthService {
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  login(payload: LoginRequest): Promise<LoginResponseData> {
    return this.http.post<LoginResponseData>('/api/v1/auth/login', payload, {
      fallbackErrorMessage: 'Unable to sign in. Please try again.',
    });
  }

  getMe(): Promise<AuthUser> {
    return this.http.get<AuthUser>('/api/v1/auth/me', {
      fallbackErrorMessage: 'Unable to fetch user profile.',
    });
  }
}
