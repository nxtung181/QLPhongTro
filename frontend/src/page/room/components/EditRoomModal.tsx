import { useState, useEffect } from "react";
import type { Room } from "../../../features/room/Room";
import type { Apartment } from "../../../features/apartment/Apartment";
import ModalInput from "../../../components/common/ModalInput";

interface EditRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (room: Room) => void;
  room: Room;
  selectedApartment?: Apartment;
}

interface RoomFormState {
  id: number;
  name: string;
  floor: number | string;
  area: number | string;
  maxOccupancy: number | string;
  price: number | string;
  status: Room["status"];
  note: string;
  debt: number;
  stayingPeople: number;
  tenant?: string | null;
}

const EditRoomModal: React.FC<EditRoomModalProps> = ({
  isOpen,
  onClose,
  onSave,
  room,
  selectedApartment,
}) => {
  const [formData, setFormData] = useState<RoomFormState>({
    ...room,
    note: room.note || "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (room) {
      setFormData({
        ...room,
        note: room.note || "",
      });
      setErrors({});
    }
  }, [room]);

  if (!isOpen) return null;
  const validate = () => {
    const newErrors: Record<string, string> = {};
    const maxFloor = selectedApartment?.numberOfFloors || 100;

    if (!formData.name.trim()) {
      newErrors.name = "Tên phòng không được để trống.";
    }

    if (formData.floor === "" || Number(formData.floor) <= 0) {
      newErrors.floor = "Tầng không hợp lệ.";
    } else if (Number(formData.floor) > maxFloor) {
      newErrors.floor = `Tầng không được lớn hơn ${maxFloor}.`;
    }

    if (formData.area === "" || Number(formData.area) <= 0) {
      newErrors.area = "Diện tích phải lớn hơn 0.";
    }

    if (formData.maxOccupancy === "" || Number(formData.maxOccupancy) <= 0) {
      newErrors.maxOccupancy = "Số người tối đa phải lớn hơn 0.";
    }

    if (formData.price === "") {
      newErrors.price = "Vui lòng nhập giá thuê.";
    } else if (Number(formData.price) < 0) {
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
        const n = { ...prev };
        delete n[name];
        return n;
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
      const updatedRoom: Room = {
        ...room,
        name: formData.name,
        note: formData.note,
        status: formData.status,
        floor: Number(formData.floor),
        area: Number(formData.area),
        maxOccupancy: Number(formData.maxOccupancy),
        price: Number(formData.price),
        debt: room.debt,
        stayingPeople: room.stayingPeople,
        tenant: room.tenant,
      };

      onSave(updatedRoom);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            🏠 Chỉnh sửa phòng:{" "}
            <span className="text-green-600">{room.name}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ModalInput
            label="Số phòng"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="VD: P201"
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
              min={1}
              required
              error={errors.floor}
            />
            <ModalInput
              label="Diện tích (m²)"
              name="area"
              value={formData.area}
              onChange={handleChange}
              mode="number"
              min={1}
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
              min={1}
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
            placeholder="Thêm ghi chú (nếu có)..."
          />

          <div className="flex justify-end space-x-3 pt-5 border-t mt-6">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="py-2 px-5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition shadow-md"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditRoomModal;
