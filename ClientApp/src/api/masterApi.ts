import axiosClient, { buildPaginationParams } from './axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';
import type { ClientCompany, ClientCompanyFormData } from '@/types/company';
import type { Industry, KeySkill, DropdownOption, ClientCompanyDropdown, IndustryDropdown, KeySkillsDropdown, LovDropdownOption } from '@/types/common';

export const companyApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
    industryId?: number;
    subIndustryId?: number;
  }) => {
    const queryParams = buildPaginationParams({
      ...params,
      extra: {
        industryId: params.industryId,
        subIndustryId: params.subIndustryId,
      },
    });
    const response = await axiosClient.get<ApiResponse<PagedResult<ClientCompany>>>('/ClientCompanies/GetAllpage', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<ClientCompany>>('/ClientCompanies/GetById', { params: { id } });
    return response.data;
  },

  add: async (data: ClientCompanyFormData) => {
    const response = await axiosClient.post<ApiResponse<number>>('/ClientCompanies/Add', data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/ClientCompanies/Delete', { params: { id } });
    return response.data;
  },
};

export const industryApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<Industry>>>('/Industry/GetAllIndustry', { params: queryParams });
    return response.data;
  },

  getSubIndustries: async (parentId: number, params?: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams({
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
      search: params?.search,
      sortField: params?.sortField,
      sortOrder: params?.sortOrder,
      extra: { ParentId: parentId },
    });
    const response = await axiosClient.get<ApiResponse<PagedResult<Industry>>>('/Industry/GetAllSubIndustry', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<Industry>>('/Industry/GetById', { params: { id } });
    return response.data;
  },

  add: async (data: Partial<Industry>) => {
    const response = await axiosClient.post<ApiResponse<number>>('/Industry/Add', data);
    return response.data;
  },

  delete: async (id: number, flag: string) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/Industry/Delete', { params: { id, Flag: flag } });
    return response.data;
  },
};

export const keySkillsApi = {
  getAll: async (params: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams(params);
    const response = await axiosClient.get<ApiResponse<PagedResult<KeySkill>>>('/KeySkills/GetAllKeySkills', { params: queryParams });
    return response.data;
  },

  getSubSkills: async (parentId: number, params?: {
    page: number;
    pageSize: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryParams = buildPaginationParams({
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
      search: params?.search,
      sortField: params?.sortField,
      sortOrder: params?.sortOrder,
      extra: { ParentId: parentId },
    });
    const response = await axiosClient.get<ApiResponse<PagedResult<KeySkill>>>('/KeySkills/GetAllSubKeySkills', { params: queryParams });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await axiosClient.get<ApiResponse<KeySkill>>('/KeySkills/GetById', { params: { id } });
    return response.data;
  },

  add: async (data: Partial<KeySkill>) => {
    const response = await axiosClient.post<ApiResponse<number>>('/KeySkills/Add', data);
    return response.data;
  },

  delete: async (id: number, flag: string) => {
    const response = await axiosClient.delete<ApiResponse<number>>('/KeySkills/Delete', { params: { id, Flag: flag } });
    return response.data;
  },
};

export const dropdownApi = {
  getLovMaster: async (lovColumn: string) => {
    const response = await axiosClient.get<ApiResponse<LovDropdownOption[]>>('/Dropdown/LovMaster', { params: { Lov_column: lovColumn } });
    return response.data;
  },

  getUserName: async () => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/UserName');
    return response.data;
  },

  getRoleName: async () => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/RoleName');
    return response.data;
  },

  getMenuList: async () => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/MenuList');
    return response.data;
  },

  getClientCompanyDropdown: async () => {
    const response = await axiosClient.get<ApiResponse<ClientCompanyDropdown[]>>('/Dropdown/ClientCompany');
    return response.data;
  },

  getIndustryDropdown: async () => {
    const response = await axiosClient.get<ApiResponse<IndustryDropdown[]>>('/Dropdown/Industry');
    return response.data;
  },

  getSubIndustryDropdown: async (parentId: number) => {
    const response = await axiosClient.get<ApiResponse<IndustryDropdown[]>>('/Dropdown/SubIndustry', { params: { ParentId: parentId } });
    return response.data;
  },

  getKeySkillsDropdown: async () => {
    const response = await axiosClient.get<ApiResponse<KeySkillsDropdown[]>>('/Dropdown/KeySkills');
    return response.data;
  },

  getSubSkillsDropdown: async (parentId: number) => {
    const response = await axiosClient.get<ApiResponse<KeySkillsDropdown[]>>('/Dropdown/SubSkills', { params: { ParentId: parentId } });
    return response.data;
  },

  getCountryDropdown: async () => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/Country');
    return response.data;
  },

  getStateDropdown: async (countryId: string | number) => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/State', { params: { countryId } });
    return response.data;
  },

  getCityDropdown: async (countryId: string | number, stateId: string | number) => {
    const response = await axiosClient.get<ApiResponse<DropdownOption[]>>('/Dropdown/City', { params: { countryId, stateId } });
    return response.data;
  },
};
