import React, { useState, useEffect } from "react";
import { X, Save, Check, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import {
  type CashFlow,
  type CashFlowRequest,
  type CashFlowCategory,
  getCategoryLabel,
} from "../../../features/cash-flow/CashFlow";
import ModalInput from "../../../components/common/ModalInput";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CashFlowRequest) => void;
  initialData?: CashFlow | null;
  apartmentId: number;
}

const CATEGORY_LIST: CashFlowCategory[] = [
  "ROOM_RENT",
  "SERVICE_FEE",
  "REPAIR",
  "SALARY",
  "OTHER",
];

const CashFlowModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  apartmentId,
}) => {
  const [formData, setFormData] = useState<CashFlowRequest>({
    type: "EXPENSE",
    category: "OTHER",
    amount: 0,
    flowDate: new Date().toISOString().split("T")[0],
    note: "",
    apartmentId: apartmentId,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        type: initialData.type,
        category: initialData.category,
        amount: initialData.amount,
        flowDate: initialData.flowDate.split("T")[0],
        note: initialData.note || "",
        apartmentId: initialData.apartmentId,
      });
    } else {
      setFormData({
        type: "EXPENSE",
        category: "OTHER",
        amount: 0,
        flowDate: new Date().toISOString().split("T")[0],
        note: "",
        apartmentId: apartmentId,
      });
    }
    setErrors({});
  }, [initialData, isOpen, apartmentId]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (Number(formData.amount) <= 0)
      newErrors.amount = "Số tiền phải lớn hơn 0";
    if (!formData.flowDate) newErrors.flowDate = "Vui lòng chọn ngày";
    if (!formData.category) newErrors.category = "Vui lòng chọn danh mục";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        amount: Number(formData.amount),
      });
    }
  };

  const isIncome = formData.type === "INCOME";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 animate-scale overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {initialData ? "Chỉnh sửa phiếu" : "Lập phiếu mới"}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Ghi nhận giao dịch vào sổ quỹ
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* 1. LOẠI PHIẾU (Segmented Control) */}
          <div className="bg-gray-100 p-1 rounded-xl flex relative">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "INCOME" })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 z-10 ${
                isIncome
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {isIncome ? (
                <Check className="w-4 h-4" />
              ) : (
                <ArrowUpCircle className="w-4 h-4" />
              )}
              PHIẾU THU
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "EXPENSE" })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 z-10 ${
                !isIncome
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {!isIncome ? (
                <Check className="w-4 h-4" />
              ) : (
                <ArrowDownCircle className="w-4 h-4" />
              )}
              PHIẾU CHI
            </button>
          </div>

          {/* 2. SỐ TIỀN & NGÀY */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-1">
              <ModalInput
                label="Số tiền (VNĐ)"
                name="amount"
                mode="currency"
                value={formData.amount}
                onChange={handleChange}
                required
                error={errors.amount}
                placeholder="0"
                className={`font-bold text-lg ${
                  isIncome ? "text-green-600" : "text-red-600"
                }`}
                autoFocus
              />
            </div>

            <div className="col-span-1">
              <ModalInput
                label="Ngày ghi nhận"
                name="flowDate"
                type="date"
                value={formData.flowDate}
                onChange={handleChange}
                required
                error={errors.flowDate}
              />
            </div>
          </div>

          {/* 3. DANH MỤC */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Danh mục <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                name="category"
                className={`block w-full px-3 py-2.5 border rounded-lg shadow-sm bg-white focus:ring-2 focus:ring-opacity-50 sm:text-sm appearance-none outline-none transition-all ${
                  errors.category
                    ? "border-red-500 focus:ring-red-200"
                    : isIncome
                    ? "border-gray-300 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-300 focus:border-red-500 focus:ring-red-200"
                }`}
                value={formData.category}
                onChange={handleChange}
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>
              {/* Custom Arrow Icon */}
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
            {errors.category && (
              <p className="mt-1 text-xs text-red-500 animate-pulse font-medium">
                {errors.category}
              </p>
            )}
          </div>

          {/* 4. GHI CHÚ */}
          <ModalInput
            label="Diễn giải / Ghi chú"
            name="note"
            isTextArea
            rows={3}
            value={formData.note}
            onChange={handleChange}
            placeholder="Nhập chi tiết nội dung giao dịch..."
          />

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className={`px-6 py-2.5 rounded-lg text-white font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2 ${
                isIncome
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              <Save className="w-4 h-4" />
              {initialData ? "Cập nhật" : "Lưu phiếu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CashFlowModal;
