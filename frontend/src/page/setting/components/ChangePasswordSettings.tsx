import { Loader2, Save } from "lucide-react";
import React, { useState } from "react";
import { useToast } from "../../../hooks/useToast";
import { apiChangePassword } from "../../../features/user/userApi";
import type { ChangePasswordData } from "../../../features/user/User";
import ModalInput from "../../../components/common/ModalInput";

const ChangePasswordSettings: React.FC = () => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    checkNewPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateField = (name: string, value: string, allData: typeof formData) => {
    let errorMsg = "";

    switch (name) {
      case "newPassword":
        if (!value || value.length < 8) {
          errorMsg = "Mật khẩu tối thiểu 8 ký tự.";
        } else if (!/[0-9]/.test(value)) {
          errorMsg = "Cần ít nhất 1 chữ số.";
        } else if (!/[a-z]/.test(value)) {
          errorMsg = "Cần ít nhất 1 chữ thường.";
        } else if (!/[A-Z]/.test(value)) {
          errorMsg = "Cần ít nhất 1 chữ hoa.";
        } else if (!/[^a-zA-Z0-9]/.test(value)) {
          errorMsg = "Cần ký tự đặc biệt (!@#...).";
        }
        break;

      case "checkNewPassword":
        if (value !== allData.newPassword) {
          errorMsg = "Mật khẩu nhập lại không khớp.";
        }
        break;
        
      case "currentPassword":
         if (!value) errorMsg = "Vui lòng nhập mật khẩu hiện tại.";
         break;

      default:
        break;
    }

    return errorMsg;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const newData = { ...formData, [name]: value };
    setFormData(newData);

    const error = validateField(name, value, newData);
    
    setErrors((prev) => ({
      ...prev,
      [name]: error, 
    }));

    if (name === "newPassword" && newData.checkNewPassword) {
        const checkError = validateField("checkNewPassword", newData.checkNewPassword, newData);
        setErrors((prev) => ({ ...prev, checkNewPassword: checkError }));
    }
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    const errCurrent = validateField("currentPassword", formData.currentPassword, formData);
    if (errCurrent) newErrors.currentPassword = errCurrent;

    const errNew = validateField("newPassword", formData.newPassword, formData);
    if (errNew) newErrors.newPassword = errNew;

    const errCheck = validateField("checkNewPassword", formData.checkNewPassword, formData);
    if (errCheck) newErrors.checkNewPassword = errCheck;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateAll()) {
      setLoading(true);
      try {
        const data: ChangePasswordData = {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
        };
        
        await apiChangePassword(data);
        
        toast.show("Đổi mật khẩu thành công!", "success");
        setFormData({ currentPassword: "", newPassword: "", checkNewPassword: "" });
        
      } catch (error: any) {
         const backendMsg = error.response?.data?.message || error.message || "Đổi mật khẩu thất bại";
         
         if (backendMsg === "Mật khẩu hiện tại không đúng") {
             setErrors((prev) => ({ ...prev, currentPassword: backendMsg }));
         } 
         else if (backendMsg === "Mật khẩu mới không được trùng mật khẩu cũ") {
             setErrors((prev) => ({ ...prev, newPassword: backendMsg }));
         }

         toast.show(backendMsg, "error");
      } finally {
         setLoading(false);
      }
    }
  };

  return (
    <div className="shadow-md min-w-[100px] min-h-[50px] rounded-md bg-white border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
        <h3 className="font-bold text-gray-800">Đổi mật khẩu</h3>
        <p className="text-xs text-gray-500">
          Đổi mật khẩu tài khoản bạn đang sử dụng.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="grid grid-cols-1 gap-5">
          <div>
            <ModalInput
              name="currentPassword"
              label="Mật khẩu hiện tại"
              type="password"
              value={formData.currentPassword}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Nhập mật khẩu hiện tại"
              error={errors.currentPassword}
            />
          </div>
          <div>
            <ModalInput
              name="newPassword"
              label="Mật khẩu mới"
              type="password"
              value={formData.newPassword}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Nhập mật khẩu mới"
              error={errors.newPassword}
            />
          </div>
          <div>
            <ModalInput
              name="checkNewPassword"
              type="password"
              label="Nhập lại mật khẩu mới"
              value={formData.checkNewPassword}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
              placeholder="Nhập lại mật khẩu mới"
              error={errors.checkNewPassword}
            />
          </div>
          <div className="pt-6 mt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Lưu thay đổi
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordSettings;