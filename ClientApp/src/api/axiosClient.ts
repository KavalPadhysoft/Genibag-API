import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { config } from '@/config';
import type { ApiResponse } from '@/types/api';

const axiosClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

function toCamelCase(str: string): string {
  return str.replace(/^./, (c) => c.toLowerCase()).replace(/[_]([a-z])/g, (_, c) => c.toUpperCase());
}

function keysToCamelCase(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(keysToCamelCase);
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(
        ([k, v]) => [toCamelCase(k), keysToCamelCase(v)],
      ),
    );
  }
  return obj;
}

axiosClient.interceptors.request.use(
  (requestConfig: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(config.tokenKey);
    if (token && requestConfig.headers) {
      requestConfig.headers.Authorization = `Bearer ${token}`;
    }
    return requestConfig;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => {
    if (!(response.data instanceof Blob)) {
      response.data = keysToCamelCase(response.data);
    }
    return response;
  },
  (error: AxiosError<ApiResponse>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && !url.includes('/Auth/Login')) {
      localStorage.removeItem(config.tokenKey);
      localStorage.removeItem(config.userKey);
      localStorage.removeItem(config.menuKey);
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

export default axiosClient;

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === 'object' && 'message' in data) {
      return (data as ApiResponse).message || 'An error occurred';
    }
    if (error.response?.status === 403) return 'Access denied';
    if (error.response?.status === 404) return 'Resource not found';
    if (error.response?.status === 500) return 'Server error. Please try again.';
    if (error.message === 'Network Error') return 'Network error. Please check your connection.';
    return error.message || 'An error occurred';
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}

export function buildPaginationParams(params: {
  page: number;
  pageSize: number;
  search?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  extra?: Record<string, unknown>;
}): Record<string, string> {
  const queryParams: Record<string, string> = {
    start: String((params.page - 1) * params.pageSize),
    length: String(params.pageSize),
    sortColumn: params.sortField || '',
    sortColumnDir: params.sortOrder || 'asc',
    searchValue: params.search || '',
  };
  if (params.extra) {
    Object.entries(params.extra).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        queryParams[key] = String(value);
      }
    });
  }
  return queryParams;
}
