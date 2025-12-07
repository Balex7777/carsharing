import { authApi, setAccessToken, clearAccessToken } from './httpClient';
import type { TokenResponse, User } from '../types/auth';

interface RegisterPayload {
  email: string;
  full_name: string;
  password: string;
  password_confirm: string;
}

export const registerUser = async (payload: RegisterPayload): Promise<User> => {
  const response = await authApi.post<User>('/register', payload);
  return response.data;
};

export const loginUser = async (email: string, password: string): Promise<TokenResponse> => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await authApi.post<TokenResponse>('/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });

  setAccessToken(response.data.access_token);
  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await authApi.get<User>('/me');
  return response.data;
};

export const logout = () => {
  clearAccessToken();
};
