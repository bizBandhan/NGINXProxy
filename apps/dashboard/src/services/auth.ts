import api from './api';

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  last_login_at?: string;
  created_at: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  login: (email: string, password: string) => 
    api.post<LoginResponse>('/auth/login', { email, password }),
  
  me: () => api.get<User>('/auth/me'),
};

export const userService = {
  list: () => api.get<User[]>('/users'),
  
  create: (data: { email: string; name: string; password: string; role: string }) => 
    api.post<User>('/users', data),
  
  delete: (id: number) => api.delete(`/users/${id}`),
};
