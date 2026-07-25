import axiosClient from './axiosClient';
import type { ApiResponse } from '@/types/api';
import type { AuthUser, LoginPayload, ChangePasswordPayload, ForgotPasswordPayload, ResetPasswordPayload } from '@/types/auth';

export const authApi = {
  login: async (payload: LoginPayload) => {
    const params = new URLSearchParams({
      userName: payload.userName,
      password: payload.password,
    });
    const response = await axiosClient.post<ApiResponse<string>>(`/Auth/Login?${params.toString()}`);
    return response.data;
  },

  changePassword: async (payload: ChangePasswordPayload) => {
    const response = await axiosClient.post<ApiResponse>('/ChangePassword/Add', payload);
    return response.data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload) => {
    const params = new URLSearchParams({ username: payload.email });
    const response = await axiosClient.post<ApiResponse>(`/User/forgotpassword?${params.toString()}`);
    return response.data;
  },

  generateOtp: async (email: string) => {
    const params = new URLSearchParams({ Email: email });
    const response = await axiosClient.post<ApiResponse>(`/User/ForgotPassword_GenerateOTP?${params.toString()}`);
    return response.data;
  },

  verifyOtp: async (email: string, otp: string) => {
    const params = new URLSearchParams({ Email: email, Otp: otp });
    const response = await axiosClient.post<ApiResponse>(`/User/ForgotPassword_VerifyOTP?${params.toString()}`);
    return response.data;
  },

  resetPassword: async (email: string, newPassword: string, confirmPassword: string) => {
    const params = new URLSearchParams({
      Email: email,
      NewPassword: newPassword,
      ConfirmPassword: confirmPassword,
    });
    const response = await axiosClient.post<ApiResponse>(`/User/ForgotPassword_ResetPassword?${params.toString()}`);
    return response.data;
  },
};
