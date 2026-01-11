import type { LoadingStatus } from "../../utils/type";

interface User {
  id: number;
  email: string;
  name: string | null;
  phone: string | null;
  birthOfDate: string | null;
  citizenId: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
  roles: Role[];
}

interface UserState {
  user: User;
  token: string;
  isLoggedIn: boolean;
  loadingStatus: LoadingStatus;
  error: string | null;
  rememberMe: boolean;
}

interface LoginData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  agreeToTerms: boolean;
}

interface Role {
  id: number;
  name: string;
  description: string | null;
  permissions: string[];
}

interface LoginResponse {
  status: number;
  message: string;
  token: string;
  data: {
    user: User;
  };
}

interface SignUpFormData {
  name: string;
  email: string;
  password: string;
  comfirmPassword: string;
  agreeToTerms: boolean;
}

interface SignUpFormErrors {
  name?: string;
  email?: string;
  password?: string;
  comfirmPassword?: string;
  agreeToTerms?: string;
}

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormErrors {
  email?: string;
  password?: string;
}

interface UpdateUserData {
  name?: string;
  phone?: string;
  address?: string;
  birthOfDate?: string;
  citizenId?: string;
  note?: string;
}

interface ResetPasswordData {
  resetToken: string;
  password: string;
}

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export type {
  User,
  UserState,
  LoginData,
  RegisterData,
  LoginResponse,
  Role,
  SignUpFormData,
  SignUpFormErrors,
  LoginFormData,
  LoginFormErrors,
  UpdateUserData,
  ResetPasswordData,
  ChangePasswordData,
};
