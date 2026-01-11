import axios, {
  type AxiosResponse,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    console.error("Lỗi ở request interceptor:", error);
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        if (
          data.message === "INVALID_PASSWORD" ||
          data.message === "INVALID_EMAIL"
        ) {
          localStorage.removeItem("token");
          return Promise.reject(new Error("Sai tài khoản hoặc mật khẩu."));
        }
        localStorage.removeItem("token");
        window.location.href = "/login";
        return Promise.reject(new Error("Phiên đăng nhập hết hạn"));
      }

      if (status === 403) {
        console.error("Lỗi 403 - Forbidden. Bạn không có quyền.");
      }

      return Promise.reject(data);
    }

    if (error.request) {
      console.error("Network Error:", error);
      return Promise.reject({ message: "Lỗi mạng, vui lòng thử lại." });
    }

    console.error("Axios Error:", error.message);
    return Promise.reject(error);
  }
);

export default axiosClient;
