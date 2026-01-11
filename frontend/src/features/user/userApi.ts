import axiosClient from "../../config/axiosClient";
import type {
  LoginData,
  User,
  RegisterData,
  LoginResponse,
  UpdateUserData,
  ResetPasswordData,
  ChangePasswordData,
} from "./User";

const apiLoginUser = async (
  data: LoginData
): Promise<{ user: User; token: string }> => {
  const payload = {
    email: data.email,
    password: data.password,
  };

  const response: LoginResponse = await axiosClient.post(
    "/auth/login",
    payload
  );

  console.log(response);

  if (response && response.token && response.data.user) {
    return {
      user: response.data.user,
      token: response.token,
    };
  } else {
    throw new Error("Dữ liệu đăng nhập trả về không hợp lệ.");
  }
};

const apiRegisterUser = async (newUser: RegisterData) => {
  const { name, agreeToTerms, ...dataRegister } = newUser;
  await axiosClient.post("/auth/register", dataRegister);
  return "response";
};

const apiUpdateUser = async (
  userId: number,
  data: UpdateUserData
): Promise<User> => {
  const response: User = await axiosClient.put(`/user/${userId}`, data);
  return response;
};

const apiForgotPassword = async (email: string) => {
  const response = await axiosClient.post("/auth/forgot-password", { email });
  return response;
};

const apiVerifyOtp = async (email: string, otp: string) => {
  const response = await axiosClient.post("/auth/verify-otp", { email, otp });
  console.log(response);
  return response;
};

const apiResetPassword = async (data: ResetPasswordData) => {
  console.log(data);
  const response = await axiosClient.post("/auth/reset-password", data);
  console.log(response);
  return response;
};

const apiChangePassword = async (data: ChangePasswordData) => {
  const response = await axiosClient.post("/auth/change-password", data);
  return response.data;
};

export {
  apiRegisterUser,
  apiLoginUser,
  apiUpdateUser,
  apiForgotPassword,
  apiVerifyOtp,
  apiResetPassword,
  apiChangePassword,
};
