export interface User {
  id: number;
  userName: string;
  password?: string;
  isActive: boolean;
  isDeleted: boolean;
  email: string;
  mobileNumber: string;
  roleId: number;
  rolename: string;
  createdBy?: number;
  createdDate?: string;
  lastModifiedBy?: number;
  lastModifiedDate?: string;
}

export interface UserFormData {
  id: number;
  userName: string;
  password?: string;
  confirmPassword?: string;
  isActive: boolean;
  email: string;
  mobileNumber: string;
  roleId: number;
}
