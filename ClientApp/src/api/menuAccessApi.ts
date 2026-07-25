import axiosClient from './axiosClient';
import type { ApiResponse } from '@/types/api';
import type { MenuAccessDto } from '@/types/menu';

export const menuAccessApi = {
  getMenuAccess: async () => {
    const response = await axiosClient.get<MenuAccessDto[]>('/MenuAccess/GetMenuAccess');
    return response.data;
  },
};
