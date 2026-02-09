import { $axios } from "@/http";
import $api from "@/http/api";
import type { AuthResMessage, AuthResponse, ChangePass, ForgotPassword, LoginData, LoginResponse, RegisterData, ResetPassword, User, Verify2FAData } from "../types/authTypes";

export const loginUser = async (data: LoginData): Promise<LoginResponse> => {
  const response = await $axios.post(`/auth/login`, data);
  return response.data;
};

export const verify2FA = async (data: Verify2FAData): Promise<AuthResponse> => {
  const response = await $axios.post(`/auth/verify-2fa`, data);
  return response.data;
};
export const forgotPassword = async (data: ForgotPassword): Promise<AuthResMessage> => {
  const response = await $axios.post(`/auth/forgot-password`, data);
  return response.data;
};
export const resetPassword = async (data: ResetPassword): Promise<AuthResMessage> => {
  const response = await $axios.post(`/auth/reset-password`, data);
  return response.data;
};

export const changePassword = async (data: ChangePass): Promise<AuthResMessage> => {
  const response = await $axios.post(`/auth/change-password`, data);
  return response.data;
};

export const registerUser = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await $axios.post(`/auth/create`, data);
  return response.data;
};

export const getProfile = async (): Promise<User> => {
  const response = await $api.get(`/auth/user/me`);
  return response.data;
};

export const refreshToken = async (): Promise<{ accessToken: string }> => {
  const response = await $axios.get(`/auth/refresh-token`);
  return response.data;
};

export const setPassword = async (data: { token: string; newPassword: string }): Promise<{ message: string; status?: string }> => {
  const response = await $axios.post(`/auth/set-password`, data);
  return response.data;
};

export const updateMe = async (data: { twoFactorEnabled?: boolean; emailNotificationsEnabled?: boolean }): Promise<User> => {
  const response = await $api.patch(`/auth/user/me`, data);
  return response.data;
};
