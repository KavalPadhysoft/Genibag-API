import axiosClient, { buildPaginationParams } from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { Menu, MenuFormData } from '@/types/menu';

export const menuApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<Menu>>>('/Menu/GetAllpage', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<Menu>>('/Menu/GetById', { params: { id } });
    return response.data;
  },

  add: async (data: MenuFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/Menu/Add', data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/Menu/Delete', { params: { id } });
    return response.data;
  },
};
