import axiosClient, { buildPaginationParams } from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { JobOpening, JobOpeningFormData } from '@/types/jobOpening';

export const jobOpeningApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<JobOpening>>>('/JobOpenings/GetAllpage', { params: queryParams });
    return response.data;
  },

  getById: async (id: number, signal?: AbortSignal) => {
    const response = await axiosClient.get<ApiResponse<JobOpening>>('/JobOpenings/GetById', { params: { id }, signal });
    return response.data;
  },

  add: async (data: JobOpeningFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'jobDescriptionFile') {
        if (value instanceof File) formData.append('JobDescriptionFile', value);
        return;
      }
      if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });
    const response = await axiosClient.post<ApiResponse<number>>('/JobOpenings/Add', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Keep this relative to axiosClient's baseURL. Prefixing it with /api would
  // produce /api/api/... when VITE_API_BASE_URL is /api.
  getFileUrl: (id: number) => `/JobOpenings/DownloadFile?id=${id}`,

  delete: async (id: number) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/JobOpenings/Delete', { params: { id } });
    return response.data;
  },
};

export const dashboardApi = {
  getDashboardData: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<JobOpening>>>('/Dashboard/GetDashboardDataForJobOpenings', { params: queryParams });
    return response.data;
  },
};
