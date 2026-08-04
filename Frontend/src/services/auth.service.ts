import { api } from '../lib/apiClient';
import type { LoginInput, LoginResponse, User } from '../types';

export const authService = {
  login: (input: LoginInput) => api.post<LoginResponse>('/auth/login', input, { auth: false }),
  me: () => api.get<User>('/auth/me')
};