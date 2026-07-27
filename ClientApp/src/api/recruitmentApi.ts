import axiosClient from './axiosClient';
import type { ApiResponse } from '@/types/api';
import type { DropdownOption, PagedResponse, Candidate, CandidateAssignment, Interview, FollowUp, FollowUpSummary } from '@/types/recruitment';

const unwrap = <T>(response: { data: ApiResponse<T> }) => {
  if (!response.data.isSuccess) throw new Error(response.data.message || 'The request failed.');
  return response.data.data as T;
};

export const recruitmentApi = {
  list: async <T>(resource: string, params: Record<string, unknown>, signal?: AbortSignal) => unwrap(await axiosClient.get<ApiResponse<PagedResponse<T>>>(`/${resource}`, { params, signal })),
  save: async <T extends object>(resource: string, id: number | undefined, data: T) => unwrap(await (id ? axiosClient.put<ApiResponse<unknown>>(`/${resource}/${id}`, data) : axiosClient.post<ApiResponse<unknown>>(`/${resource}`, data))),
  remove: async (resource: string, id: number) => axiosClient.delete(`/${resource}/${id}`),
  dropdown: async (type: string, search = '', signal?: AbortSignal) => unwrap(await axiosClient.get<ApiResponse<DropdownOption[]>>(`/dropdowns/${type}`, { params: { search, pageNumber: 1, pageSize: 50 }, signal })),
  summary: async () => unwrap(await axiosClient.get<ApiResponse<FollowUpSummary>>('/follow-ups/summary-counts')),
  uploadCandidateFile: async (candidateId: number, type: 'cv' | 'photo', file: File) => { const body = new FormData(); body.append('file', file); return axiosClient.post(`/candidates/${candidateId}/${type}`, body, { headers: { 'Content-Type': 'multipart/form-data' } }); },
  candidateFileUrl: (candidateId: number, type: 'cv' | 'photo') => `${axiosClient.defaults.baseURL}/candidates/${candidateId}/${type}`,
  candidateFile: async (candidateId: number, type: 'cv' | 'photo') => axiosClient.get(`/candidates/${candidateId}/${type}`, { responseType: 'blob' }),
  keySkills: async () => { const response = await axiosClient.get<ApiResponse<{ id: number; skill: string }[]>>('/Dropdown/KeySkills'); if (!response.data.isSuccess) throw new Error(response.data.message || 'Unable to load key skills'); return response.data.data; },
  subSkills: async (parentId: number) => { const response = await axiosClient.get<ApiResponse<{ id: number; skill: string }[]>>('/Dropdown/SubSkills', { params: { ParentId: parentId } }); if (!response.data.isSuccess) throw new Error(response.data.message || 'Unable to load sub skills'); return response.data.data; },
  addSkill: async (skill: string, parentId = 0) => { const response = await axiosClient.post<ApiResponse<number>>('/KeySkills/Add', { id: 0, parent_Id: parentId, skill, isActive: true }); if (!response.data.isSuccess) throw new Error(response.data.message || 'Unable to add skill'); return Number(response.data.data); },
};

export type { Candidate, CandidateAssignment, Interview, FollowUp };
