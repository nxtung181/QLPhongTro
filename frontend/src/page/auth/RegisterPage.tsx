import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, CheckCircle, UserPlus } from "lucide-react";

import { apiRegisterUser } from "../../features/user/userApi";
import { useToast } from "../../hooks/useToast";

import { InputField } from "../../components/common/InputField";
import type {
  SignUpFormData,
  SignUpFormErrors,
} from "../../features/user/User";

const initialSignUpFormData: SignUpFormData = {
  name: "",
  email: "",
  password: "",
  comfirmPassword: "",
  agreeToTerms: false,
};

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState<SignUpFormData>(
    initialSignUpFormData
  );
  const [errors, setErrors] = useState<SignUpFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    const fieldName = name as keyof SignUpFormErrors;

    const updatedFormData = {
      ...formData,
      [name]: newValue,
    };

    const currentErrors = validateForm(updatedFormData);

    setFormData(updatedFormData);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: currentErrors[fieldName],
    }));
  };

  const validateForm = (data: SignUpFormData): SignUpFormErrors => {
    const newErrors: SignUpFormErrors = {};

    if (!data.name) newErrors.name = "Vui lòng nhập tên của bạn!";
    else if (data.name.length < 3)
      newErrors.name = "Tên quá ngắn (tối thiểu 3 ký tự).";

    if (!data.email) newErrors.email = "Email không được để trống.";
    else if (!/\S+@\S+\.\S+/.test(data.email))
      newErrors.email = "Email không hợp lệ.";

    const password = data.password;
    if (!password || password.length < 8) {
      newErrors.password = "Mật khẩu tối thiểu 8 ký tự.";
    } else {
      if (!/[0-9]/.test(password)) newErrors.password = "Cần ít nhất 1 chữ số.";
      else if (!/[a-z]/.test(password))
        newErrors.password = "Cần ít nhất 1 chữ thường.";
      else if (!/[A-Z]/.test(password))
        newErrors.password = "Cần ít nhất 1 chữ hoa.";
      else if (!/[^a-zA-Z0-9]/.test(password))
        newErrors.password = "Cần ký tự đặc biệt (!@#...).";
    }

    if (!data.comfirmPassword)
      newErrors.comfirmPassword = "Vui lòng xác nhận mật khẩu.";
    else if (data.comfirmPassword !== data.password)
      newErrors.comfirmPassword = "Mật khẩu không khớp.";

    if (!data.agreeToTerms)
      newErrors.agreeToTerms = "Bạn cần đồng ý với điều khoản.";

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);

    try {
      const { comfirmPassword, ...registerData } = formData;
      await apiRegisterUser(registerData);

      toast.show("Đăng ký thành công! Đang chuyển hướng...", "success");
      setFormData(initialSignUpFormData);

      setTimeout(() => {
        navigate("/login", {
          state: {
            email: registerData.email,
            password: registerData.password,
          },
        });
      }, 1500);
    } catch (error: any) {
      console.error(error);
      const message =
        error?.response?.data?.message || "Đăng ký thất bại. Thử lại sau.";
      toast.show(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100 animate-scaleIn">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Tạo tài khoản mới
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Điền thông tin để bắt đầu
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Sử dụng InputField với prop icon */}
          <InputField
            label="Họ và tên"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            icon={User}
            placeholder="Nguyễn Văn A"
            required
          />

          <InputField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
            placeholder="name@example.com"
            required
          />

          <InputField
            label="Mật khẩu"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
            placeholder="••••••••"
            required
          />

          <InputField
            label="Xác nhận mật khẩu"
            name="comfirmPassword"
            type="password"
            value={formData.comfirmPassword}
            onChange={handleChange}
            error={errors.comfirmPassword}
            icon={CheckCircle}
            placeholder="••••••••"
            required
          />

          <div className="flex items-start mt-4 mb-6">
            <div className="flex items-center h-5">
              <input
                id="agreeToTerms"
                name="agreeToTerms"
                type="checkbox"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
              />
            </div>
            <div className="ml-2 text-sm">
              <label
                htmlFor="agreeToTerms"
                className="font-medium text-gray-700 cursor-pointer"
              >
                Tôi đồng ý với{" "}
                <a
                  href="#"
                  className="text-green-600 hover:text-green-500 hover:underline"
                >
                  Điều khoản & Điều kiện
                </a>
              </label>
              {errors.agreeToTerms && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.agreeToTerms}
                </p>
              )}
            </div>
          </div>

          {/* Button Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 border border-transparent rounded-xl text-lg font-medium text-white shadow-lg shadow-green-200
              transition-all duration-200 ease-in-out flex justify-center items-center
              ${
                isLoading
                  ? "bg-green-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 hover:scale-[1.02] active:scale-[0.98]"
              }
            `}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Đang đăng ký...
              </>
            ) : (
              "Đăng ký tài khoản"
            )}
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-6 text-center border-t pt-4">
          <p className="text-sm text-gray-600">
            Đã có tài khoản?{" "}
            <Link
              to="/login"
              className="font-semibold text-green-600 hover:text-green-500 hover:underline transition"
            >
              Đăng nhập ngay
            </Link>
          </p>
          <div className="mt-2">
            <Link
              to="/forgot-password"
              className="text-sm text-gray-500 hover:text-gray-700 hover:underline transition"
            >
              Quên mật khẩu?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
