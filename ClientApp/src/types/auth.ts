export interface AuthUser {
  userId: number;
  userName: string;
  roleId: number;
  roleName: string;
  token: string;
}

export interface LoginPayload {
  userName: string;
  password: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}
