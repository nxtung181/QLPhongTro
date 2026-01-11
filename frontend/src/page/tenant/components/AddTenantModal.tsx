import React, { useState, useEffect } from "react";
import { Users, AlertCircle } from "lucide-react";
import type { NewTenantData } from "../../../features/tenant/Tenant";
import type { Room } from "../../../features/room/Room";
import ModalInput from "../../../components/common/ModalInput";
import ComboboxInput from "../../../components/common/ComboboxInput";


interface AddTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tenant: NewTenantData) => void;
  availableRooms: Room[];
}

interface TenantFormState {
  name: string;
  phone: string;
  citizenId: string;
  joinedAt: string;
  email: string;
  birthOfDate: string;
  hometown: string;
  note: string;
}

const getInitialState = (): TenantFormState => ({
  name: "",
  phone: "",
  citizenId: "",
  joinedAt: new Date().toISOString().split("T")[0],
  email: "",
  birthOfDate: "",
  hometown: "",
  note: "",
});

const AddTenantModal: React.FC<AddTenantModalProps> = ({
  isOpen,
  onClose,
  onSave,
  availableRooms,
}) => {
  const [formData, setFormData] = useState<TenantFormState>(getInitialState());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomQuery, setRoomQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialState());
      setSelectedRoom(null);
      setRoomQuery("");
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredRooms =
    roomQuery === ""
      ? availableRooms
      : availableRooms.filter((room) =>
          room.name
            .toLowerCase()
            .replace(/\s+/g, "")
            .includes(roomQuery.toLowerCase().replace(/\s+/g, ""))
        );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (errors[name]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "Vui lòng nhập họ tên.";

    const phoneRegex = /^0\d{9}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại.";
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = "SĐT không hợp lệ (10 số, bắt đầu bằng 0).";
    }

    if (!selectedRoom) {
      newErrors.roomId = "Vui lòng chọn phòng.";
    }

    if (!formData.joinedAt) newErrors.joinedAt = "Chọn ngày vào ở.";

    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate() && selectedRoom) {
      onSave({
        ...formData,
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        citizenId: formData.citizenId || undefined,
        email: formData.email || undefined,
        birthOfDate: formData.birthOfDate || undefined,
        hometown: formData.hometown || undefined,
        note: formData.note || undefined,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Users className="h-6 w-6 mr-2 text-green-600" />
            Thêm người thuê (Ở ghép)
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 max-h-[75vh] overflow-y-auto pr-2"
        >
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <h4 className="text-xs font-bold text-green-800 uppercase mb-3 tracking-wide">
              Thông tin bắt buộc
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <ModalInput
                label="Họ và tên"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ví dụ: Nguyễn Văn A"
                required
                error={errors.name}
              />
              <ModalInput
                label="Số điện thoại"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="09..."
                required
                error={errors.phone}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div className="relative">
                <ComboboxInput
                  label="Chọn phòng ở ghép"
                  value={selectedRoom}
                  onChange={setSelectedRoom}
                  options={availableRooms}
                  displayValue={(room) =>
                    `${room.name} (Tầng ${room.floor || "?"})`
                  }
                  renderOption={(room) => (
                    <>
                      <span className="font-medium">{room.name}</span>
                      <span className="text-gray-500 ml-1 text-xs">
                        - Tầng {room.floor} (Đang ở: {room.stayingPeople}/
                        {room.maxOccupancy})
                      </span>
                    </>
                  )}
                  placeholder={
                    availableRooms.length === 0
                      ? "Không có phòng khả dụng"
                      : "Tìm phòng đang ở..."
                  }
                  disabled={availableRooms.length === 0}
                  required
                  error={errors.roomId}
                  disabledReason="Không có phòng nào đang ở còn chỗ trống."
                />
              </div>
              <ModalInput
                label="Ngày vào ở"
                name="joinedAt"
                type="date"
                value={formData.joinedAt}
                onChange={handleChange}
                required
                error={errors.joinedAt}
              />
            </div>
          </div>

          <div className="px-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 tracking-wide mt-2">
              Thông tin bổ sung (Tùy chọn)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
              <ModalInput
                label="CCCD / CMND"
                name="citizenId"
                value={formData.citizenId}
                onChange={handleChange}
                placeholder="0123..."
              />
              <ModalInput
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="email@example.com"
                error={errors.email}
              />
              <ModalInput
                label="Ngày sinh"
                name="birthOfDate"
                type="date"
                value={formData.birthOfDate}
                onChange={handleChange}
              />
              <ModalInput
                label="Quê quán"
                name="hometown"
                value={formData.hometown}
                onChange={handleChange}
                placeholder="Hà Nội"
              />
            </div>

            <ModalInput
              label="Ghi chú"
              name="note"
              type="textarea"
              value={formData.note}
              onChange={handleChange}
              placeholder="Ghi chú thêm..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="py-2 px-5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition shadow-md disabled:bg-gray-400"
              disabled={availableRooms.length === 0}
            >
              Lưu người thuê
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTenantModal;
