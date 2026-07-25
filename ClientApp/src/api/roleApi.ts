import axiosClient, { buildPaginationParams } from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { Role, RoleFormData } from '@/types/role';

export const roleApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<Role>>>('/Role/GetAllpage', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<Role>>('/Role/GetById', { params: { id } });
    return response.data;
  },

  save: async (data: RoleFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/Role/Save', data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/Role/Delete', { params: { id } });
    return response.data;
  },
};
