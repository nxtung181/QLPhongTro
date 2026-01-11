import type {
  UserState,
  LoginData,
  RegisterData,
  UpdateUserData,
  ResetPasswordData,
} from "./User";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  apiForgotPassword,
  apiLoginUser,
  apiRegisterUser,
  apiResetPassword,
  apiUpdateUser,
  apiVerifyOtp,
} from "./userApi";
import type { User } from "./User";

const storedToken = localStorage.getItem("token");
const storedUserJson = localStorage.getItem("user_profile");
const storedUser = storedUserJson ? (JSON.parse(storedUserJson) as User) : null;
const remembered = localStorage.getItem("rememberMe") === "true";

const initialState: UserState = {
  user: remembered ? storedUser : null,
  isLoggedIn: remembered ? !!storedToken : false,
  token: remembered ? storedToken : null,
  loadingStatus: "idle",
  error: null,
  rememberMe: remembered,
};

const loginUser = createAsyncThunk(
  "user/login",
  async (loginData: LoginData, { rejectWithValue }) => {
    try {
      localStorage.removeItem("selectedApartmentId");
      localStorage.removeItem("token");
      const { user, token } = await apiLoginUser(loginData);

      if (loginData.rememberMe) {
        localStorage.setItem("token", token);
        localStorage.setItem("user_profile", JSON.stringify(user));
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.setItem("token", token);
        localStorage.removeItem("user_profile");
        localStorage.removeItem("rememberMe");
      }

      return { user, token };
    } catch (error) {
      console.log(error);
      return rejectWithValue("Sai tài khoản hoặc mật khẩu");
    }
  }
);

const registerUser = createAsyncThunk(
  "user/register",
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      const response: string = await apiRegisterUser(data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi không xác định");
    }
  }
);

export const updateUser = createAsyncThunk<
  User,
  { userId: number; data: UpdateUserData },
  { rejectValue: string }
>("user/update", async ({ userId, data }, { rejectWithValue }) => {
  try {
    const updatedUser = await apiUpdateUser(userId, data);

    const storedUser = localStorage.getItem("user_profile");
    if (storedUser) {
      const currentUser = JSON.parse(storedUser);
      const newUser = { ...currentUser, ...updatedUser };
      localStorage.setItem("user_profile", JSON.stringify(newUser));
    }
    console.log(updatedUser);
    return updatedUser;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi cập nhật thông tin");
  }
});

export const forgotPassword = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("user/forgotPassword", async (email, { rejectWithValue }) => {
  try {
    return await apiForgotPassword(email);
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi gửi OTP");
  }
});

export const verifyOtp = createAsyncThunk<
  string,
  { email: string; otp: string },
  { rejectValue: string }
>("user/verifyOtp", async (data, { rejectWithValue }) => {
  try {
    return await apiVerifyOtp(data.email, data.otp);
  } catch (error) {
    console.log(error);
    return rejectWithValue("OTP không đúng");
  }
});

export const resetPassword = createAsyncThunk<
  string,
  ResetPasswordData,
  { rejectValue: string }
>("user/resetPassword", async (data, { rejectWithValue }) => {
  try {
    return await apiResetPassword(data);
  } catch (error: any) {
    return rejectWithValue(error.message || "Lỗi đổi mật khẩu");
  }
});

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logoutUser: (state) => {
      state.user = null;
      state.isLoggedIn = false;
      state.loadingStatus = "idle";
      state.error = null;
      state.rememberMe = false;
      state.token = null;

      localStorage.removeItem("selectedApartmentId");
      localStorage.removeItem("token");
      localStorage.removeItem("user_profile");
      localStorage.removeItem("rememberMe");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        state.isLoggedIn = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;

        state.rememberMe = action.meta.arg.rememberMe;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.isLoggedIn = false;
        state.user = null;
        state.error = action.payload as string;

        localStorage.removeItem("token");
        localStorage.removeItem("user_profile");
        localStorage.removeItem("rememberMe");
      })
      .addCase(registerUser.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loadingStatus = "succeeded";
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.user) {
          state.user = { ...state.user, ...action.payload };
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload as string;
      });

    const addAsyncCase = (thunk: any) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loadingStatus = "loading";
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state) => {
          state.loadingStatus = "succeeded";
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loadingStatus = "failed";
          state.error = action.payload as string;
        });
    };

    addAsyncCase(forgotPassword);
    addAsyncCase(verifyOtp);
    addAsyncCase(resetPassword);
  },
});

export { loginUser, registerUser };
export const { logoutUser } = userSlice.actions;
export default userSlice.reducer;
