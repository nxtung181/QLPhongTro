import React, { useState } from "react";
import { Info } from "lucide-react";

import type {
  ServiceRequest,
  unitType,
} from "../../../features/service/Service";

import ModalInput from "../../../components/common/ModalInput";

interface AddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (service: ServiceRequest) => void;
  apartmentId: number;
  serviceUnits: unitType[];
}

const UNIT_DESCRIPTIONS: Record<string, string> = {
  kWh: "⚡ Tính theo công tơ điện: Hệ thống sẽ yêu cầu nhập chỉ số cũ và mới hàng tháng. Thành tiền = (Mới - Cũ) x Đơn giá.",
  Khối: "💧 Tính theo đồng hồ nước: Hệ thống sẽ yêu cầu nhập chỉ số cũ và mới hàng tháng. Thành tiền = (Mới - Cũ) x Đơn giá.",
  Người:
    "👥 Tính theo đầu người: Thành tiền = Số người thực tế trong phòng x Đơn giá.",
  Phòng:
    "🏠 Tính theo phòng: Phí cố định hàng tháng cho phòng này, không phụ thuộc số người.",
  Tháng: "📅 Phí cố định hàng tháng (tương tự tính theo Phòng).",
  Lần: "🔢 Tính theo số lần sử dụng dịch vụ trong tháng.",
};

const AddServiceModal: React.FC<AddServiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  apartmentId,
  serviceUnits,
}) => {
  const defaultUnit =
    serviceUnits && serviceUnits.length > 0 ? serviceUnits[0] : "kWh";

  const getInitialState = () => ({
    name: "",
    unit: defaultUnit,
    isUtilityReading: defaultUnit === "kWh" || defaultUnit === "Khối",
    note: "",
  });

  const [formData, setFormData] = useState(getInitialState());

  if (!isOpen) return null;

s  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const newValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  const handleUnitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;

    let isUtility = formData.isUtilityReading;
    if (newUnit === "kWh" || newUnit === "Khối") {
      isUtility = true;
    } else if (["Người", "Phòng", "Tháng"].includes(newUnit)) {
      isUtility = false;
    }

    setFormData((prev) => ({
      ...prev,
      unit: newUnit,
      isUtilityReading: isUtility,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requestData: ServiceRequest = {
      name: formData.name.trim(),
      unit: formData.unit as unitType,
      note: formData.note.trim() || undefined,
      isUtilityReading: formData.isUtilityReading,
      apartmentId: apartmentId,
    };
    onSave(requestData);
    setFormData(getInitialState());
  };

  const handleClose = () => {
    setFormData(getInitialState());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            ⚙️ Thêm dịch vụ mới
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <ModalInput
            label="Tên dịch vụ"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Ví dụ: Tiền điện, Tiền nước, Rác..."
            error={!formData.name ? "Vui lòng điền tên dịch vụ." : ""}
            required
          />

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
            <p className="text-sm font-bold text-gray-700 uppercase">
              Cấu hình tính phí
            </p>

            {/* Select Unit */}
            <div>
              <label
                htmlFor="unit"
                className="block mb-1.5 text-sm font-medium text-gray-700"
              >
                Đơn vị tính <span className="text-red-500">*</span>
              </label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleUnitChange}
                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5"
              >
                {serviceUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            {/* Mô tả cách tính tiền (Info Box) */}
            <div className="flex items-start gap-3 bg-blue-50 text-blue-800 p-3 rounded-md text-xs border border-blue-100">
              <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>
                {UNIT_DESCRIPTIONS[formData.unit] || "Cách tính phí tuỳ chỉnh."}
              </span>
            </div>

            {/* Checkbox */}
            <div className="flex items-center">
              <input
                id="isUtilityReading"
                name="isUtilityReading"
                type="checkbox"
                checked={formData.isUtilityReading}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
              />
              <label
                htmlFor="isUtilityReading"
                className="ml-2 text-sm font-medium text-gray-700 cursor-pointer select-none"
              >
                Có ghi chỉ số cũ/mới (Công tơ)
              </label>
            </div>
          </div>

          <ModalInput
            label="Ghi chú"
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Mô tả thêm (nếu có)..."
            type="textarea"
          />

          <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
            <button
              type="button"
              onClick={handleClose}
              className="py-2 px-5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="py-2 px-5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition shadow-md disabled:bg-green-400"
              disabled={!formData.name}
            >
              Lưu dịch vụ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddServiceModal;
