import type { IHttpClient } from './httpClient';

export interface LoginRequest {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponseData {
  accessToken: string;
  user: {
    id: number;
    username: string;
    fullName: string;
    role: string;
  };
}

export class AuthService {
  private readonly http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  login(payload: LoginRequest): Promise<LoginResponseData> {
    return this.http.post<LoginResponseData>('/auth/login', payload, {
      fallbackErrorMessage: 'Unable to sign in. Please try again.',
    });
  }
}
