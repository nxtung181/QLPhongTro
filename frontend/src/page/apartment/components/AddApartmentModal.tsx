import React, { useState, useEffect } from "react";
import axios from "axios"; // Cần import axios
import { Loader2, CreditCard, UserCheck, AlertCircle } from "lucide-react";
import type { NewApartmentRequest } from "../../../features/apartment/Apartment";
import ModalInput from "../../../components/common/ModalInput";
import { apiGetBankOwnerName, apiGetListBank } from "../../../features/apartment/apartmentApi";

// Lấy Key từ .env
const BANK_API_KEY = import.meta.env.VITE_BANK_API_KEY || "";
const BANK_API_SECRET = import.meta.env.VITE_BANK_API_SECRET || "";

interface AddApartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apartment: NewApartmentRequest) => void;
  landlordId: number;
}

interface BankOption {
  id: number;
  name: string;
  shortName: string;
  code: string;
  bin: string; // Cần trường này để gọi API lookup
}

const initialFormData: NewApartmentRequest = {
  name: "",
  address: "",
  numberOfFloors: 0,
  note: "",
  bankName: "",
  bankShortName: "",
  bankAccountNumber: "",
  bankPhone: "",
};

const AddApartmentModal: React.FC<AddApartmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});


  const validate = (dataToCheck?: typeof formData) => {
    const data = dataToCheck || formData;
    const NewErrors: Record<string, string> = {};
    if (!data.name.trim()) NewErrors.name = "Vui lòng nhập tên toà nhà";
    if (!data.address.trim()) NewErrors.address = "Vui lòng nhập địa chỉ";
    if (data.numberOfFloors <= 0) NewErrors.numberOfFloors = "Số tầng > 0";

    setErrors(NewErrors);
    return Object.keys(NewErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? parseInt(value, 10) || 0 : value;

    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
    if (errors[name])
      setErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-scaleIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center border-b px-6 py-4 mb-4 bg-gray-50 rounded-t-2xl">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            🏘️ Thêm nhà trọ mới
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-200 rounded-full"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 pb-6 space-y-6"
        >
          {/* Phần thông tin cơ bản giữ nguyên */}
          <section>
            <h4 className="text-sm font-bold text-gray-500 uppercase mb-3 border-b pb-1">
              Thông tin cơ bản
            </h4>
            <div className="space-y-4">
              <ModalInput
                label="Tên nhà trọ"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                required
                autoFocus
              />
              <ModalInput
                label="Địa chỉ"
                name="address"
                value={formData.address}
                onChange={handleChange}
                error={errors.address}
                required
              />
              <div className="gap-4">
                <ModalInput
                  label="Số tầng"
                  name="numberOfFloors"
                  type="number"
                  value={formData.numberOfFloors}
                  onChange={handleChange}
                  error={errors.numberOfFloors}
                  min={1}
                />
              </div>
            </div>
          </section>

          <section>
            <ModalInput
              label="Ghi chú thêm"
              name="note"
              value={formData.note as string}
              onChange={handleChange}
              type="textarea"
              rows={2}
            />
          </section>

          <div className="flex justify-end gap-3 pt-4 border-t mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 transition shadow-md"
            >
              Lưu thông tin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddApartmentModal;
