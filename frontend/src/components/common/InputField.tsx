import React, { useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

interface InputFieldProps {
  label: string;
  name: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: React.ElementType;
  className?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  error,
  placeholder,
  required = false,
  disabled = false,
  icon: Icon,
  className = "",
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordInput = type === "password";

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const currentType = isPasswordInput
    ? showPassword
      ? "text"
      : "password"
    : type;

  return (
    <div className={`mb-4 ${className}`}>
      {/* Label */}
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div className="relative">
        {/* Icon trang trí (Bên trái) */}
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon
              className={`h-5 w-5 ${error ? "text-red-400" : "text-gray-400"}`}
            />
          </div>
        )}

        {/* Input */}
        <input
          id={name}
          type={currentType}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`
            block w-full py-2.5 border rounded-lg shadow-sm transition duration-200 sm:text-sm
            focus:ring-1 focus:outline-none
            ${
              Icon ? "pl-10" : "pl-3"
            }
            ${
              isPasswordInput ? "pr-10" : "pr-3"
            }
            ${
              error
                ? "border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50"
                : "border-gray-300 text-gray-900 focus:border-green-500 focus:ring-green-500 bg-white"
            }
            ${disabled ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""}
          `}
        />

        {isPasswordInput && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {/* Hiển thị lỗi */}
      {error && (
        <div className="flex items-center mt-1 text-red-600 text-xs animate-fadeIn">
          <AlertCircle className="w-3 h-3 mr-1" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
