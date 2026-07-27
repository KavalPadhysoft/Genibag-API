import React, { createContext, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '@/api/authApi';
import { menuAccessApi } from '@/api/menuAccessApi';
import { useAuthStore, useMenuStore } from '@/store';
import type { AuthUser, LoginPayload, ChangePasswordPayload, ForgotPasswordPayload, ResetPasswordPayload } from '@/types/auth';
import type { SidebarMenu } from '@/types/menu';
import { getErrorMessage } from '@/api/axiosClient';

interface AuthContextType {
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
  forgotPassword: (payload: ForgotPasswordPayload) => Promise<void>;
  generateOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resetPassword: (email: string, otp: string, newPassword: string, confirmPassword: string) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  return decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join(''),
  );
}

function parseTokenPayload(token: string): { userId: number; userName: string; roleId: number; roleName: string } | null {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(base64UrlDecode(payload));

    console.log('[Auth] JWT decoded claims:', Object.keys(decoded), decoded);

    const rawUserId = decoded.sub
      || decoded.nameid
      || decoded.NameIdentifier
      || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
      || decoded.id
      || decoded.UserId
      || decoded.userid
      || '0';

    console.log('[Auth] Extracted userId:', rawUserId, 'from token');

    return {
      userId: parseInt(rawUserId),
      userName: decoded.unique_name || decoded.name || '',
      roleId: parseInt(decoded.RoleId || decoded.roleId || '0'),
      roleName: decoded.RoleName || decoded.roleName || '',
    };
  } catch (e) {
    console.error('[Auth] Failed to parse token:', e);
    return null;
  }
}

function buildSidebarMenus(menus: ReturnType<typeof useMenuStore.getState>['menus']): SidebarMenu[] {
  return menus;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { login: storeLogin, logout: storeLogout, user } = useAuthStore();
  const { setMenus, clearMenus } = useMenuStore();
  const [isLoading, setIsLoading] = React.useState(false);

  const login = useCallback(async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(payload);
      if (response.isSuccess && response.data) {
        const token = response.data as string;
        const tokenPayload = parseTokenPayload(token);

        if (!tokenPayload) {
          throw new Error('Invalid token received');
        }

        console.log('[Auth] Parsed token payload:', tokenPayload);

        const authUser: AuthUser = {
          userId: tokenPayload.userId,
          userName: tokenPayload.userName,
          roleId: tokenPayload.roleId,
          roleName: tokenPayload.roleName,
          token,
        };

        console.log('[Auth] Storing auth user:', { userId: authUser.userId, userName: authUser.userName });
        storeLogin(authUser);

        try {
          const menuResponse = await menuAccessApi.getMenuAccess();
          if (menuResponse && Array.isArray(menuResponse)) {
            const menuTree = buildMenuTree(menuResponse);
            setMenus(menuTree);
          }
        } catch {
          // Menu loading failed, user can still access basic features
        }

        navigate('/dashboard');
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [storeLogin, setMenus, navigate]);

  const logout = useCallback(() => {
    storeLogout();
    clearMenus();
    navigate('/login');
  }, [storeLogout, clearMenus, navigate]);

  const changePassword = useCallback(async (payload: ChangePasswordPayload) => {
    setIsLoading(true);
    try {
      const response = await authApi.changePassword(payload);
      if (response.isSuccess) {
        toast.success('Password changed successfully');
      } else {
        throw new Error(response.message || 'Failed to change password');
      }
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const forgotPassword = useCallback(async (payload: ForgotPasswordPayload) => {
    setIsLoading(true);
    try {
      const response = await authApi.generateOtp(payload.email);
      if (!response.isSuccess) {
        throw new Error(response.message || 'Failed to send OTP');
      }
      toast.success('OTP sent to your email');
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const generateOtp = useCallback(async (email: string) => {
    setIsLoading(true);
    try {
      const response = await authApi.generateOtp(email);
      if (!response.isSuccess) {
        throw new Error(response.message || 'Failed to generate OTP');
      }
      toast.success('OTP sent to your email');
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    setIsLoading(true);
    try {
      const response = await authApi.verifyOtp(email, otp);
      if (!response.isSuccess) {
        throw new Error(response.message || 'Invalid OTP');
      }
      toast.success('OTP verified successfully');
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string, otp: string, newPassword: string, confirmPassword: string) => {
    setIsLoading(true);
    try {
      const response = await authApi.resetPassword(email, newPassword, confirmPassword);
      if (!response.isSuccess) {
        throw new Error(response.message || 'Failed to reset password');
      }
      toast.success('Password reset successfully');
      navigate('/login');
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        changePassword,
        forgotPassword,
        generateOtp,
        verifyOtp,
        resetPassword,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

const ROUTE_MAP: Record<string, string> = {
  dashboard: '/dashboard',
  users: '/configuration/users',
  user: '/configuration/users',
  menus: '/configuration/menus',
  menu: '/configuration/menus',
  role: '/configuration/roles',
  roles: '/configuration/roles',
  'common master': '/configuration/common-master',
  'commonmaster': '/configuration/common-master',
  industry: '/masters/industry',
  industries: '/masters/industry',
  'sub industry': '/masters/industry',
  subindustry: '/masters/industry',
  'key skills': '/masters/key-skills',
  keyskills: '/masters/key-skills',
  'key skill': '/masters/key-skills',
  keyskill: '/masters/key-skills',
  'sub key skills': '/masters/key-skills',
  subkeyskills: '/masters/key-skills',
  'sub key skill': '/masters/key-skills',
  subkeyskill: '/masters/key-skills',
  company: '/companies',
  companies: '/companies',
  'job opening': '/job-openings',
  'jobopenings': '/job-openings',
  'job openings': '/job-openings',
  candidate: '/candidates',
  candidates: '/candidates',
  'candidate assignment': '/candidates',
  'candidate assignments': '/candidates',
  candidateassignment: '/candidates',
  candidateassignments: '/candidates',
  interview: '/candidates',
  interviews: '/candidates',
  'follow-up': '/candidates',
  'follow-ups': '/candidates',
  followup: '/candidates',
  followups: '/candidates',
  profile: '/profile',
  'change password': '/change-password',
  'changepassword': '/change-password',
};

function normalizeMenuUrl(name: string, url: string): string {
  const lowerName = name.toLowerCase().trim();
  if (ROUTE_MAP[lowerName]) return ROUTE_MAP[lowerName];

  const slug = lowerName.replace(/\s+/g, '');
  for (const [key, route] of Object.entries(ROUTE_MAP)) {
    const keySlug = key.replace(/\s+/g, '');
    if (slug.includes(keySlug) || keySlug.includes(slug)) return route;
  }

  if (url && url !== '/') {
    const lowerUrl = url.toLowerCase().trim();
    for (const [key, route] of Object.entries(ROUTE_MAP)) {
      const keySlug = key.replace(/\s+/g, '');
      if (lowerUrl.includes(keySlug) || lowerUrl.includes(key)) return route;
    }
    if (lowerUrl.startsWith('/')) return lowerUrl;
    return '/' + lowerUrl;
  }

  return '';
}

function buildMenuTree(menus: any[]): SidebarMenu[] {
  const map = new Map<number, SidebarMenu>();
  const roots: SidebarMenu[] = [];

  menus.forEach((m) => {
    map.set(m.id, {
      id: m.id,
      parentId: m.parentId,
      name: m.name,
      icon: m.icon || '',
      url: normalizeMenuUrl(m.name || '', m.url || ''),
      displayOrder: m.displayOrder || 0,
      children: [],
      isRead: m.isRead,
      isCreate: m.isCreate,
      isUpdate: m.isUpdate,
      isDelete: m.isDelete,
    });
  });

  map.forEach((menu) => {
    if (menu.parentId && map.has(menu.parentId)) {
      map.get(menu.parentId)!.children.push(menu);
    } else {
      roots.push(menu);
    }
  });

  const sortMenus = (items: SidebarMenu[]) => {
    items.sort((a, b) => a.displayOrder - b.displayOrder);
    items.forEach((item) => sortMenus(item.children));
  };

  sortMenus(roots);
  return roots;
}
