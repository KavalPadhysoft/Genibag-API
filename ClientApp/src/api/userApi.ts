import axiosClient, { buildPaginationParams } from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { User, UserFormData } from '@/types/user';

export const userApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<User>>>('/User/GetAllpage', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<User>>('/User/GetById', { params: { id } });
    return response.data;
  },

  add: async (data: UserFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/User/Add', data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/User/Delete', { params: { id } });
    return response.data;
  },

  resetPassword: async (username: string) => {
    const params = new URLSearchParams({ username });
    const response = await axiosClient.post<ApiResponse>(`/User/ResetPassword?${params.toString()}`);
    return response.data;
  },

  exportToExcel: async (params: Record<string, string>) => {
    const response = await axiosClient.get('/User/ExportToExcel', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  exportToPdf: async (params: Record<string, string>) => {
    const response = await axiosClient.get('/User/ExportToPdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
