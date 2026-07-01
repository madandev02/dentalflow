import axios from 'axios';
import type { ApiError } from '../types/api';

const baseURL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api').replace(/\/$/, '');
const storageKey = 'dentalflow.token';
const sessionKey = 'dentalflow.session-token';

export const api = axios.create({
  baseURL,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error?.response;

    const normalized: ApiError = {
      status: response?.status,
      message: response?.data?.message ?? error?.message ?? 'Something went wrong.',
      errors: response?.data?.errors,
    };

    return Promise.reject(normalized);
  },
);

export function getStoredToken(): string | null {
  return localStorage.getItem(storageKey) ?? sessionStorage.getItem(sessionKey);
}

export function setStoredToken(token: string, rememberMe: boolean): void {
  localStorage.removeItem(storageKey);
  sessionStorage.removeItem(sessionKey);

  if (rememberMe) {
    localStorage.setItem(storageKey, token);
    return;
  }

  sessionStorage.setItem(sessionKey, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(storageKey);
  sessionStorage.removeItem(sessionKey);
}

export function isRequestError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'message' in error;
}