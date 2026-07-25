import { create } from 'zustand';
import { config } from '@/config';
import type { AuthUser } from '@/types/auth';
import type { SidebarMenu } from '@/types/menu';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    try {
      const stored = localStorage.getItem(config.userKey);
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      if (parsed && parsed.userId === 0 && parsed.token) {
        try {
          const payload = parsed.token.split('.')[1];
          let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
          while (base64.length % 4) base64 += '=';
          const decoded = JSON.parse(decodeURIComponent(
            atob(base64).split('').map((c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''),
          ));
          const rawId = decoded.sub || decoded.nameid || decoded.NameIdentifier
            || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
            || decoded.id || decoded.UserId || decoded.userid || '0';
          const fixedId = parseInt(rawId);
          if (fixedId > 0) {
            parsed.userId = fixedId;
            localStorage.setItem(config.userKey, JSON.stringify(parsed));
            console.log('[Store] Fixed stale userId:', fixedId);
          }
        } catch {
          // Token parse failed, keep original
        }
      }
      return parsed;
    } catch {
      return null;
    }
  })(),
  isAuthenticated: !!localStorage.getItem(config.tokenKey),

  login: (user) => {
    localStorage.setItem(config.tokenKey, user.token);
    localStorage.setItem(config.userKey, JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem(config.tokenKey);
    localStorage.removeItem(config.userKey);
    localStorage.removeItem(config.menuKey);
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (partial) => {
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, ...partial };
      localStorage.setItem(config.userKey, JSON.stringify(updated));
      return { user: updated };
    });
  },
}));

interface MenuState {
  menus: SidebarMenu[];
  setMenus: (menus: SidebarMenu[]) => void;
  clearMenus: () => void;
  hasPermission: (menuUrl: string, permission: 'isRead' | 'isCreate' | 'isUpdate' | 'isDelete') => boolean;
}

export const useMenuStore = create<MenuState>((set, get) => ({
  menus: (() => {
    try {
      const stored = localStorage.getItem(config.menuKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  })(),

  setMenus: (menus) => {
    localStorage.setItem(config.menuKey, JSON.stringify(menus));
    set({ menus });
  },

  clearMenus: () => {
    localStorage.removeItem(config.menuKey);
    set({ menus: [] });
  },

  hasPermission: (menuUrl, permission) => {
    const { menus } = get();
    const findMenu = (items: SidebarMenu[]): SidebarMenu | null => {
      for (const item of items) {
        if (item.url && menuUrl.startsWith(item.url)) return item;
        if (item.children.length > 0) {
          const found = findMenu(item.children);
          if (found) return found;
        }
      }
      return null;
    };
    const menu = findMenu(menus);
    return menu ? menu[permission] : false;
  },
}));

interface SidebarState {
  isOpen: boolean;
  isMobileOpen: boolean;
  toggleSidebar: () => void;
  setMobileOpen: (open: boolean) => void;
  closeMobile: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  isMobileOpen: false,
  toggleSidebar: () => set((state) => ({ isOpen: !state.isOpen })),
  setMobileOpen: (open) => set({ isMobileOpen: open }),
  closeMobile: () => set({ isMobileOpen: false }),
}));
