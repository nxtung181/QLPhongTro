import React, { useState, useEffect } from "react";
import { Save, Loader2, Mail, Camera } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../hooks/hooks";
import { updateUser } from "../../../features/user/userSlice";
import { useToast } from "../../../hooks/useToast";

const UserProfileSettings: React.FC = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { user } = useAppSelector((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    birthOfDate: "",
    citizenId: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
        birthOfDate: user.birthOfDate || "",
        citizenId: user.citizenId || "",
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await dispatch(updateUser({ userId: user.id, data: formData })).unwrap();
      toast.show("Cập nhật hồ sơ thành công!", "success");
    } catch (error) {
      console.error(error);
      toast.show("Lỗi cập nhật hồ sơ!", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="xl:col-span-1">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center text-center sticky top-24">
          <div className="relative group cursor-pointer">
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-green-400 to-blue-500 flex items-center justify-center text-white text-4xl font-bold shadow-lg mb-4">
              {user.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="text-white w-8 h-8" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 mt-2">
            {user?.roles?.some((r) => r.name === "landlord")
              ? "Chủ trọ"
              : user?.roles?.[0]?.name}
          </span>

          <div className="w-full mt-6 pt-6 border-t border-gray-100 text-left space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">
                Email đăng nhập
              </label>
              <div className="flex items-center gap-2 mt-1 text-gray-700 font-medium bg-gray-50 p-2 rounded-lg">
                <Mail size={16} className="text-gray-400" />
                {user.email}
              </div>
            </div>
            <p className="text-xs text-gray-400 italic">
              * Email không thể thay đổi. Liên hệ Admin nếu cần hỗ trợ.
            </p>
          </div>
        </div>
      </div>

      <div className="xl:col-span-2">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="font-bold text-gray-800">Thông tin chi tiết</h3>
            <p className="text-xs text-gray-500">
              Cập nhật thông tin cá nhân của bạn
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Họ và tên
                </label>
                <input
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="Nhập họ tên đầy đủ"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Số điện thoại
                </label>
                <input
                  name="phone"
                  type="text"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="Số điện thoại liên hệ"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Địa chỉ liên hệ
              </label>
              <input
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                placeholder="Số nhà, đường, phường/xã..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Ngày sinh
                </label>
                <input
                  name="birthOfDate"
                  type="date"
                  value={formData.birthOfDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  CCCD / CMND
                </label>
                <input
                  name="citizenId"
                  type="text"
                  value={formData.citizenId}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                  placeholder="Số thẻ căn cước"
                />
              </div>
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
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserProfileSettings;
