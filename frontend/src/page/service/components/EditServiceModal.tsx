import React, { useState, useEffect } from "react";

import type { Service, unitType } from "../../../features/service/Service";

import ModalInput from "../../../components/common/ModalInput";

interface EditServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (service: Service) => void;
  service: Service | null; 
  serviceUnits: unitType[]; 
}

const EditServiceModal: React.FC<EditServiceModalProps> = ({
  isOpen,
  onClose,
  service,
  onSave,
  serviceUnits,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    unit: "kWh" as unitType,
    isUtilityReading: false,
    note: "",
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        unit: service.unit,
        isUtilityReading: service.isUtilityReading || false,
        note: service.note || "",
      });
    }
  }, [service]);

  if (!isOpen || !service) {
    return null;
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    const newValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    const finalValue =
      (type === "text" || type === "textarea") && typeof newValue === "string"
        ? newValue.trimStart()
        : newValue;

    setFormData((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;

    onSave({
      id: service.id,
      name: formData.name.trim(),
      unit: formData.unit,
      isUtilityReading: formData.isUtilityReading, 
      note: formData.note.trim() || undefined,
    });
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            ✏️ Chỉnh sửa dịch vụ
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ModalInput
            label="Tên dịch vụ"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="VD: Tiền điện, Tiền nước"
            error={!formData.name ? "Vui lòng điền tên dịch vụ." : ""}
            required
          />

          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-3">
            <p className="text-sm font-semibold text-green-700 mb-2">
              Cấu hình tính phí
            </p>

            <ModalInput
              label="Đây là dịch vụ ghi chỉ số (có Công tơ điện/nước)"
              name="isUtilityReading"
              type="checkbox"
              checked={formData.isUtilityReading}
              onChange={handleChange}
            />

            <div>
              <label
                htmlFor="unit"
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                Đơn vị tính <span className="text-red-500">*</span>
              </label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5"
              >
                {serviceUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {formData.isUtilityReading
                  ? "Dịch vụ ghi chỉ số thường dùng đơn vị: kWh, Khối..."
                  : "Dịch vụ cố định thường dùng đơn vị: Tháng, Người..."}
              </p>
            </div>
          </div>

          <ModalInput
            label="Ghi chú"
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Thêm ghi chú (nếu có)..."
            type="textarea"
          />

          <div className="flex justify-end space-x-3 pt-5 border-t mt-6">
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
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditServiceModal;
