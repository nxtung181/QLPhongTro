import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Send, Loader2, Megaphone } from "lucide-react";
import axiosClient from "../../config/axiosClient";
import { useToast } from "../../hooks/useToast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  apartmentId: number | null;
}

interface NotificationForm {
  title: string;
  content: string;
  type: string;
  url: string | undefined;
}

const CreateNotificationModal: React.FC<Props> = ({
  isOpen,
  onClose,
  apartmentId,
}) => {
  const toast = useToast();

  const [isSending, setIsSending] = useState(false);
  const [formData, setFormData] = useState<NotificationForm>({
    title: "",
    content: "",
    type: "info",
    url: undefined,
  });

  if (!isOpen || !apartmentId) return null;

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert("Vui lòng nhập tiêu đề và nội dung!");
      return;
    }

    setIsSending(true);
    try {
      if (formData.url === "") setFormData({ ...formData, url: undefined });
      const postData = { ...formData, apartmentId: apartmentId };

      await axiosClient.post(`/notifications`, postData);

      toast.show("Gửi thông báo thành công", "success");

      setFormData({ title: "", content: "", type: "general", url: "" });
      onClose();
    } catch (error) {
      console.error("Gửi thất bại", error);
      alert("Lỗi khi gửi thông báo.");
    } finally {
      setIsSending(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden transform transition-all scale-100">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-green-50">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-green-600" />
            <h3 className="font-bold text-green-900">Gửi thông báo cư dân</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSendNotification} className="p-6 space-y-4">
          <div className="col-span-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Loại tin
            </label>
            <select
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value })
              }
            >
              <option value="info">Thông báo chung</option>
              <option value="payment">Thu tiền</option>
              <option value="warning">Khẩn cấp</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Tiêu đề <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Thông báo cắt điện..."
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Nội dung chi tiết <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Nhập nội dung thông báo..."
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
            />
          </div>
          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Gửi ngay
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default CreateNotificationModal;
