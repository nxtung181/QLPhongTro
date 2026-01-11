import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";

interface ModalInputProps {
  label: string;
  name: string;
  value?: string | number;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  type?: string;
  mode?: "text" | "number" | "currency";
  isTextArea?: boolean;
  readOnly?: boolean;
  required?: boolean;
  placeholder?: string;
  min?: number;
  className?: string;
  checked?: boolean;
  error?: string;
  disabled?: boolean;
  rows?: number;
  autoFocus?: boolean;
}

const ModalInput: React.FC<ModalInputProps> = ({
  label,
  name,
  value = "",
  onChange,
  type = "text",
  mode = "text",
  isTextArea = false,
  required = false,
  readOnly = false,
  placeholder = "",
  className = "",
  checked,
  error,
  disabled = false,
  rows = 3,
  autoFocus = false,
}) => {
  if (type === "checkbox") {
    return (
      <div className={`mb-3`}>
        <div className="flex items-center h-full pt-1">
          <input
            id={name}
            name={name}
            type="checkbox"
            checked={checked}
            onChange={onChange as any}
            disabled={readOnly || disabled}
            autoFocus={autoFocus}
            className={`h-5 w-5 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer ${
              error ? "border-red-500" : ""
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          />
          <label
            htmlFor={name}
            className={`ml-2 block text-sm font-medium text-gray-700 select-none ${
              disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            }`}
          >
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        </div>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }

  const [displayValue, setDisplayValue] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  const formatCurrency = (val: string | number) => {
    if (!val) return "";
    const cleanVal = String(val).replace(/\D/g, "");
    return cleanVal.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  useEffect(() => {
    if (mode === "currency" && value !== "") {
      setDisplayValue(formatCurrency(value));
    } else {
      setDisplayValue(String(value));
    }
  }, [value, mode]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const inputValue = e.target.value;
    let rawValue = inputValue;

    if (mode === "currency" || mode === "number") {
      rawValue = inputValue.replace(/\D/g, "");
      setDisplayValue(
        mode === "currency" ? formatCurrency(rawValue) : rawValue
      );
    } else {
      setDisplayValue(inputValue);
    }

    if (onChange) {
      const syntheticEvent = {
        ...e,
        target: {
          ...e.target,
          name: name,
          value: rawValue,
          type: type,
        },
      } as unknown as React.ChangeEvent<HTMLInputElement>;

      onChange(syntheticEvent);
    }
  };

  const isPasswordType = type === "password";
  const inputType = isPasswordType
    ? showPassword
      ? "text"
      : "password"
    : mode === "currency" || mode === "number"
    ? "text"
    : type;

  return (
    <div className={`mb-3 ${className}`}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {isTextArea ? (
        <textarea
          id={name}
          name={name}
          value={displayValue}
          onChange={handleChange}
          rows={rows}
          readOnly={readOnly}
          disabled={disabled}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors ${
            error ? "border-red-500 bg-red-50" : "border-gray-300"
          } ${
            readOnly || disabled
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : "bg-white"
          }`}
        />
      ) : (
        <div className="relative mt-1">
          {" "}
          <input
            id={name}
            name={name}
            type={inputType}
            value={displayValue}
            onChange={handleChange}
            readOnly={readOnly}
            disabled={disabled}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors 
            ${
              error
                ? "border-red-500 bg-red-50 text-red-900 placeholder-red-300"
                : "border-gray-300"
            } 
            ${
              readOnly || disabled
                ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                : "bg-white"
            }
            ${
              isPasswordType ? "pr-10" : ""
            }
            `}
          />
          {isPasswordType && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs text-red-500 animate-pulse font-medium">
          {error}
        </p>
      )}
    </div>
  );
};

export default ModalInput;
