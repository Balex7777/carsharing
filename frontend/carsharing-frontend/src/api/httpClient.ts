import axios from 'axios';

const ACCESS_TOKEN_KEY = 'carsharing_access_token';

export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const authApi = axios.create({
  baseURL: 'http://localhost:8001/api/auth'
});

export const rentalApi = axios.create({
  baseURL: 'http://localhost:8002/api'
});

const apis = [authApi, rentalApi];

apis.forEach((instance) => {
  instance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
});
