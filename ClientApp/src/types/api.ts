// API response wrapper matching CommonViewModel from backend
export interface ApiResponse<T = unknown> {
  isSuccess: boolean;
  isConfirm: boolean;
  statusCode: ApiStatusCode;
  message: string | null;
  data: T;
}

export enum ApiStatusCode {
  Error = 0,
  Success = 1,
  NotFound = 2,
  Exist = 3,
  Failed = 4,
}

// Paged result matching PagedResult<T> from backend
export interface PagedResult<T> {
  start: number;
  startIndex: number;
  length: number;
  recordsFiltered: number;
  recordsTotal: number;
  data: T[];
}

// Pagination query params matching DataTables-style params
export interface PaginationParams {
  start: number;
  length: number;
  sortColumn?: string;
  sortColumnDir?: 'asc' | 'desc';
  searchValue?: string;
}
