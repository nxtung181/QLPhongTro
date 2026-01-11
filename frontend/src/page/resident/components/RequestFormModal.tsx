import React, { useState, useEffect } from "react";
import { X, Save, Loader2, Lock, Globe } from "lucide-react";
import type {
  Issue,
  CreateIssuePayload,
  UpdateIssuePayload,
} from "../../../features/issue/Issue";
import { getRequestTypesText } from "../../../utils/getStatus";
import ModalInput from "../../../components/common/ModalInput";

interface Props {
  apartmentId: number;
  initialData?: Issue | null;
  onClose: () => void;
  onSubmit: (data: CreateIssuePayload | UpdateIssuePayload) => Promise<void>;
  types: string[];
}

const RequestFormModal: React.FC<Props> = ({
  apartmentId,
  initialData,
  onClose,
  onSubmit,
  types,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setErrors] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: types[0] || "other",
    anonymous: false,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        content: initialData.content,
        type: initialData.type,
        anonymous: initialData.anonymous,
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      setErrors(true);
      return;
    }

    setLoading(true);
    try {
      const payload = initialData
        ? { ...formData }
        : { ...formData, apartmentId };

      await onSubmit(payload);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h3 className="font-bold text-lg text-gray-800">
            {initialData ? "Chỉnh sửa phản ánh" : "Gửi phản ánh mới"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
          {/* Title */}
          <ModalInput
            label="Tiêu đề"
            name="title"
            value={formData.title}
            placeholder="Bóng đèn hành lang bị hỏng..."
            onChange={handleChange}
            required
            error={error ? "Vui lòng điền tiêu đề" : undefined}
          />

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Loại phản ánh
            </label>
            <div className="flex flex-wrap gap-2">
              {types.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, type })}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                    formData.type === type
                      ? "bg-green-50 border-green-500 text-green-700"
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {getRequestTypesText(type)}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <ModalInput
            label="Nội dung chi tiết"
            name="content"
            value={formData.content}
            placeholder="Mô tả chi tiết vấn đề..."
            onChange={handleChange}
          />

          {/* Anonymous Toggle */}
          <div
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
              formData.anonymous
                ? "bg-gray-800 border-gray-700 text-white"
                : "bg-gray-50 border-gray-200 text-gray-600"
            }`}
            onClick={() =>
              setFormData({ ...formData, anonymous: !formData.anonymous })
            }
          >
            <div className="flex items-center gap-3">
              {formData.anonymous ? (
                <Lock className="w-5 h-5" />
              ) : (
                <Globe className="w-5 h-5" />
              )}
              <div>
                <p className="font-bold text-sm">Gửi ẩn danh</p>
                <p className="text-xs opacity-80">
                  {formData.anonymous
                    ? "Chủ trọ sẽ không biết ai gửi."
                    : "Chủ trọ sẽ thấy tên của bạn."}
                </p>
              </div>
            </div>
            <div
              className={`w-10 h-6 rounded-full relative transition-colors ${
                formData.anonymous ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  formData.anonymous ? "translate-x-4" : ""
                }`}
              ></div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {initialData ? "Cập nhật" : "Gửi ngay"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestFormModal;
