import axios from 'axios';
import axiosClient from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { LovMaster, LovMasterFormData } from '@/types/common';

export const lovApi = {
  get: async (flag: string, lovColumn: string, lovCode?: string) => {
    const params: Record<string, string> = { flag, lovColumn };
    if (lovCode) params.lovCode = lovCode;
    const response = await axiosClient.get<ApiResponse<LovMaster[]>>('/Lov/Get', { params });
    return response.data;
  },

  getPaged: async (params: {
    flag: string;
    lovColumn?: string;
    lovCode?: string;
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const start = Math.max(0, (params.page - 1) * params.pageSize);
    const requestParams = {
      flag: params.flag,
      lovColumn: params.lovColumn ?? '',
      lovCode: params.lovCode ?? '',
      start,
      length: params.pageSize,
      sortColumn: params.sortField ?? 'DisplayOrder',
      sortColumnDir: (params.sortOrder ?? 'asc').toUpperCase(),
      searchValue: params.search ?? '',
    };

    try {
      const response = await axiosClient.get<ApiResponse<PagedResult<LovMaster>>>('/Lov/GetPaged', {
        params: requestParams,
      });
      return response.data;
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 404) {
        throw error;
      }

      const fallback = await axiosClient.get<ApiResponse<LovMaster[]>>('/Lov/Get', {
        params: {
          flag: params.flag,
          lovColumn: params.lovColumn ?? '',
          lovCode: params.lovCode ?? '',
        },
      });
      const rows = Array.isArray(fallback.data.data) ? fallback.data.data : [];
      return {
        ...fallback.data,
        data: {
          start,
          startIndex: start,
          length: params.pageSize,
          recordsTotal: rows.length,
          recordsFiltered: rows.length,
          data: rows,
        },
      } as ApiResponse<PagedResult<LovMaster>>;
    }
  },

  saveMaster: async (data: LovMasterFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/Lov/SaveMaster', data);
    return response.data;
  },

  saveDetail: async (data: LovMasterFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/Lov/SaveDetail', data);
    return response.data;
  },

  deleteDetail: async (lovColumn: string, lovCode?: string) => {
    const params: Record<string, string> = { lovColumn };
    if (lovCode) params.lovCode = lovCode;
    const response = await axiosClient.delete<ApiResponse<number>>('/Lov/DeleteDetail', { params });
    return response.data;
  },

  deleteMaster: async (lovColumn: string) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/Lov/DeleteMaster', { params: { lovColumn } });
    return response.data;
  },
};
