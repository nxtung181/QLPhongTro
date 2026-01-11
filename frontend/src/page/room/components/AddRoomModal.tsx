import React, { useState } from "react";
import type { NewRoomData } from "../../../features/room/Room";
import ModalInput from "../../../components/common/ModalInput";
import type { Apartment } from "../../../features/apartment/Apartment";

interface AddRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (room: NewRoomData) => void;
  apartmentId: number;
  selectedApartment?: Apartment;
}

interface RoomFormState {
  name: string;
  floor: number | string;
  area: number | string;
  maxOccupancy: number | string;
  price: number | string;
  status: "available" | "occupied" | "maintenance"; 
  note: string;
}

const initialFormData: RoomFormState = {
  name: "",
  floor: "",
  area: "",
  maxOccupancy: "",
  price: "",
  status: "available",
  note: "",
};

const AddRoomModal: React.FC<AddRoomModalProps> = ({
  isOpen,
  onClose,
  onSave,
  apartmentId,
  selectedApartment,
}) => {
  const [formData, setFormData] = useState<RoomFormState>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = (dataToCheck?: typeof formData) => {
    const data = dataToCheck || formData;
    const newErrors: Record<string, string> = {};
    const maxFloor = selectedApartment?.numberOfFloors || 100;
    if (!data.name.trim()) {
      newErrors.name = "Vui lòng nhập số phòng/tên phòng.";
    }

    if (data.floor === "" || Number(data.floor) <= 0) {
      newErrors.floor = "Tầng không hợp lệ.";
    } else if (Number(data.floor) > maxFloor) {
      newErrors.floor = `Tầng không được lớn hơn ${maxFloor} (Số tầng của tòa nhà).`;
    }

    if (data.area === "" || Number(data.area) <= 0) {
      newErrors.area = "Diện tích phải lớn hơn 0.";
    }

    if (data.maxOccupancy === "" || Number(data.maxOccupancy) <= 0) {
      newErrors.maxOccupancy = "Số người tối đa phải lớn hơn 0.";
    }

    if (data.price === "") {
      newErrors.price = "Vui lòng nhập giá thuê.";
    } else if (Number(data.price) < 0) {
      newErrors.price = "Giá thuê không được âm.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (errors[name]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validate()) {
      const roomDataToSave: NewRoomData = {
        apartmentId,
        name: formData.name,
        status: formData.status,
        note: formData.note,

        floor: Number(formData.floor),
        area: Number(formData.area),
        maxOccupancy: Number(formData.maxOccupancy),
        price: Number(formData.price),
      };

      onSave(roomDataToSave);

      setFormData(initialFormData);
      setErrors({});
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 transform transition-all duration-300 animate-scaleIn">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            🛏️ Thêm phòng mới
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <ModalInput
            label="Số phòng / Tên phòng"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="VD: P101, Phòng A2..."
            required
            error={errors.name}
          />

          <div className="grid grid-cols-2 gap-4">
            <ModalInput
              label="Tầng"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              mode="number"
              placeholder="1"
              required
              error={errors.floor}
            />
            <ModalInput
              label="Diện tích (m²)"
              name="area"
              value={formData.area}
              onChange={handleChange}
              mode="number"
              placeholder="20"
              required
              error={errors.area}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ModalInput
              label="Số người tối đa"
              name="maxOccupancy"
              value={formData.maxOccupancy}
              onChange={handleChange}
              mode="number"
              placeholder="2"
              required
              error={errors.maxOccupancy}
            />
            <ModalInput
              label="Giá thuê (VNĐ)"
              name="price"
              value={formData.price}
              onChange={handleChange}
              mode="currency"
              placeholder="0"
              required
              error={errors.price}
            />
          </div>

          <ModalInput
            label="Ghi chú"
            name="note"
            value={formData.note}
            onChange={handleChange}
            type="textarea"
            placeholder="Ghi chú thêm (nếu có)..."
          />

          {/* Buttons */}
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
              className="py-2 px-5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition shadow-md"
            >
              Lưu phòng
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRoomModal;
