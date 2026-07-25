export interface Role {
  id: number;
  name: string;
  isActive: boolean;
  isDeleted?: boolean;
  isAdmin: boolean;
  selectedMenu?: string;
  selectedMenuIds?: string;
  selectedMenu_Ids?: string;
  createdBy?: number;
  createdDate?: string;
  lastModifiedBy?: number;
  lastModifiedDate?: string;
}

export interface RoleFormData {
  id: number;
  name: string;
  isActive: boolean;
  isAdmin: boolean;
  selectedMenu: string;
}

export interface RolePermission {
  roleId: number;
  menuId: number;
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
}
