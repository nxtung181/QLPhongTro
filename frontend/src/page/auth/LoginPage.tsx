import { useEffect, useState } from "react";
import type { LoginFormData, LoginFormErrors } from "../../features/user/User";
import { InputField } from "../../components/common/InputField";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { loginUser } from "../../features/user/userSlice";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { LogIn, User as UserIcon } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { fetchSystemStatus } from "../../features/system/systemSlice";

const initialLoginFormData: LoginFormData = {
  email: "",
  password: "",
  rememberMe: false,
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { initialized } = useAppSelector((state) => state.system);
  const { loadingStatus } = useAppSelector((state) => state.user);

  const [loginFormData, setLoginFormData] =
    useState<LoginFormData>(initialLoginFormData);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const location = useLocation();

  useEffect(() => {
    if (location.state && location.state.email) {
      setLoginFormData((prev) => ({
        ...prev,
        email: location.state.email,
        password: location.state.password || "",
      }));
      toast.show("Đăng ký thành công, vui lòng đăng nhập!", "success");
    }
  }, [location.state]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    if (errors[name as keyof LoginFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    const newValue = type === "checkbox" ? checked : value;

    setLoginFormData((prevData) => ({
      ...prevData,
      [name]: newValue,
    }));
  };

  const validateForm = (data: LoginFormData): LoginFormErrors => {
    const newErrors: LoginFormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!data.email) {
      newErrors.email = "Vui lòng nhập email!";
    } else if (!emailRegex.test(data.email)) {
      newErrors.email = "Email không đúng định dạng!";
    }

    if (!data.password) {
      newErrors.password = "Vui lòng nhập mật khẩu!";
    } else if (data.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự!";
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateForm(loginFormData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const resultAction = await dispatch(loginUser(loginFormData));

      if (loginUser.fulfilled.match(resultAction)) {
        toast.show("Đăng nhập thành công! Đang chuyển hướng...", "success");

        const userRole = resultAction.payload.role?.name;

        setTimeout(() => {
          if (userRole === "landlord" || userRole === "admin") {
            navigate("/admin/apartments");
          } else if (userRole === "tenant") {
            navigate("/tenant/homepage");
          } else {
            navigate("/");
          }
        }, 1000);
      } else if (loginUser.rejected.match(resultAction)) {
        console.log(resultAction.payload);
        const errorPayload = resultAction.payload as string;
        toast.show(
          errorPayload || "Tài khoản hoặc mật khẩu không chính xác.",
          "warning"
        );
      }
    } catch (error) {
      console.log(error);
      toast.show("Đã xảy ra lỗi kết nối. Vui lòng thử lại sau.");
    }
  };

  const handleRegisterClick = async (e: React.MouseEvent) => {
    e.preventDefault();

    const result = await dispatch(fetchSystemStatus());

    if (fetchSystemStatus.fulfilled.match(result)) {
      const initialized = result.payload.initialized;

      if (initialized) {
        toast.show("Tài khoản chủ trọ đã được tạo", "warning");
        return;
      }

      navigate("/register");
    } else {
      toast.show("Không thể kiểm tra trạng thái hệ thống", "warning");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserIcon className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Chào mừng trở lại!
          </h2>
          <p className="text-gray-500 mt-2">Vui lòng đăng nhập để tiếp tục</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <InputField
              label="Email"
              type="text"
              value={loginFormData.email}
              name="email"
              onChange={handleChange}
              error={errors.email}
              placeholder="name123@gmail.com"
            />
          </div>

          <div>
            <InputField
              label="Mật khẩu"
              type="password"
              value={loginFormData.password}
              name="password"
              onChange={handleChange}
              error={errors.password}
              placeholder="••••••••"
            />
          </div>

          {/* Ghi nhớ & Quên mật khẩu */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={loginFormData.rememberMe}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
              />
              <label
                htmlFor="rememberMe"
                className="ml-2 block text-sm text-gray-700 cursor-pointer select-none"
              >
                Ghi nhớ tôi
              </label>
            </div>

            <div className="text-sm">
              <Link
                to="/forgot-password"
                className="font-medium text-green-600 hover:text-green-500 hover:underline transition"
              >
                Quên mật khẩu?
              </Link>
            </div>
          </div>

          {/* Nút Submit */}
          <button
            type="submit"
            disabled={loadingStatus === "loading"}
            className={`w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl text-lg font-medium text-white shadow-lg shadow-green-200
              transition-all duration-200 ease-in-out
              ${loadingStatus === "loading"
                ? "bg-green-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 hover:scale-[1.02] active:scale-[0.98]"
              }
            `}
          >
            {loadingStatus === "loading" ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Đang xử lý...
              </>
            ) : loadingStatus === "succeeded" ? (
              "Hoàn tất"
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Đăng nhập
              </>
            )}
          </button>
        </form>

        {/* Footer đăng ký */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Bạn chưa có tài khoản?{" "}
            <a
              href="#"
              onClick={handleRegisterClick}
              className="font-semibold text-green-600 hover:text-green-500 hover:underline transition"
            >
              Đăng ký ngay
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
