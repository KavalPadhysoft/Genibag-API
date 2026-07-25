export interface Menu {
  id: number;
  parentId: number;
  area: string;
  controller: string;
  url: string;
  name: string;
  parent_Menu_Name: string;
  icon: string;
  displayOrder: number;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isActive: boolean;
  isDeleted: boolean;
  createdBy?: number;
  createdDate?: string;
  lastModifiedBy?: number;
  lastModifiedDate?: string;
}

export interface MenuFormData {
  id: number;
  parentId: number;
  area: string;
  controller: string;
  url: string;
  name: string;
  icon: string;
  displayOrder: number;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isActive: boolean;
}

export interface MenuAccessDto {
  id: number;
  parentId: number | null;
  parentMenuName: string;
  area: string;
  controller: string;
  url: string;
  name: string;
  icon: string;
  displayOrder: number;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isActive: boolean;
  isDeleted: boolean;
  roleId: number;
  menuId: number;
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
  createdBy?: number;
}

export interface SidebarMenu {
  id: number;
  parentId: number | null;
  name: string;
  icon: string;
  url: string;
  displayOrder: number;
  children: SidebarMenu[];
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
}
