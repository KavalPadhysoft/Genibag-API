import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMenuStore } from '@/store';
import type { SidebarMenu } from '@/types/menu';

interface CanProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const { menus } = useMenuStore();
  const parts = permission.split('.');
  const menuUrl = parts[0]?.toLowerCase() || '';
  const action = parts[1]?.toLowerCase() || '';

  const permissionMap: Record<string, keyof SidebarMenu> = {
    view: 'isRead',
    create: 'isCreate',
    edit: 'isUpdate',
    update: 'isUpdate',
    delete: 'isDelete',
  };

  const menuKey = permissionMap[action] || 'isRead';
  const normalize = (value?: string) => (value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const requestedKey = normalize(menuUrl);
  const aliases: Record<string, string[]> = {
    company: ['company', 'companies', 'clientcompany', 'clientcompanies'],
    companies: ['company', 'companies', 'clientcompany', 'clientcompanies'],
    clientcompany: ['company', 'companies', 'clientcompany', 'clientcompanies'],
    clientcompanies: ['company', 'companies', 'clientcompany', 'clientcompanies'],
    jobopening: ['jobopening', 'jobopenings'],
    jobopenings: ['jobopening', 'jobopenings'],
    commonmaster: ['commonmaster', 'lovmaster', 'common'],
    lovmaster: ['commonmaster', 'lovmaster', 'common'],
    users: ['user', 'users'],
    user: ['user', 'users'],
    role: ['role', 'roles'],
    roles: ['role', 'roles'],
    menu: ['menu', 'menus'],
    menus: ['menu', 'menus'],
  };
  const requestedKeys = aliases[requestedKey] || [requestedKey];

  const findMenu = (items: SidebarMenu[]): SidebarMenu | null => {
    for (const item of items) {
      const itemUrl = normalize(item.url);
      const itemName = normalize(item.name);
      if (requestedKeys.some((key) => itemUrl.includes(key) || itemName.includes(key))) return item;
      if (item.children.length > 0) {
        const found = findMenu(item.children);
        if (found) return found;
      }
    }
    return null;
  };

  const menu = findMenu(menus);
  const hasPermission = menu ? (menu[menuKey] as boolean) : false;

  return hasPermission ? <>{children}</> : <>{fallback}</>;
}

export function usePermission() {
  const { menus } = useMenuStore();

  const can = (permission: string): boolean => {
    const parts = permission.split('.');
    const menuUrl = parts[0]?.toLowerCase() || '';
    const action = parts[1]?.toLowerCase() || '';

    const permissionMap: Record<string, keyof SidebarMenu> = {
      view: 'isRead',
      create: 'isCreate',
      edit: 'isUpdate',
      update: 'isUpdate',
      delete: 'isDelete',
    };

    const menuKey = permissionMap[action] || 'isRead';
    const normalize = (value?: string) => (value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const requestedKey = normalize(menuUrl);
    const aliases: Record<string, string[]> = {
      company: ['company', 'companies', 'clientcompany', 'clientcompanies'],
      companies: ['company', 'companies', 'clientcompany', 'clientcompanies'],
      clientcompany: ['company', 'companies', 'clientcompany', 'clientcompanies'],
      clientcompanies: ['company', 'companies', 'clientcompany', 'clientcompanies'],
      jobopening: ['jobopening', 'jobopenings'],
      jobopenings: ['jobopening', 'jobopenings'],
      commonmaster: ['commonmaster', 'lovmaster', 'common'],
      lovmaster: ['commonmaster', 'lovmaster', 'common'],
      users: ['user', 'users'],
      user: ['user', 'users'],
      role: ['role', 'roles'],
      roles: ['role', 'roles'],
      menu: ['menu', 'menus'],
      menus: ['menu', 'menus'],
    };
    const requestedKeys = aliases[requestedKey] || [requestedKey];

    const findMenu = (items: SidebarMenu[]): SidebarMenu | null => {
      for (const item of items) {
        const itemUrl = normalize(item.url);
        const itemName = normalize(item.name);
        if (requestedKeys.some((key) => itemUrl.includes(key) || itemName.includes(key))) return item;
        if (item.children.length > 0) {
          const found = findMenu(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    const menu = findMenu(menus);
    return menu ? (menu[menuKey] as boolean) : false;
  };

  return { can };
}
