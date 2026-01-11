import { useState } from "react";
import type {
  Vehicle,
  VehicleUpdateRequest,
} from "../../../features/vehicle/Vehicle";
import { Motorbike, X } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";

interface updateVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicle: VehicleUpdateRequest) => void;
  vehicle: Vehicle;
}

const errorInitialState: Omit<VehicleUpdateRequest, "contractTenantId" | "id"> =
  {
    type: "",
    color: "",
    plateNumber: "",
  };

const UpdateVehicleModal: React.FC<updateVehicleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  vehicle,
}) => {
  const [formData, setFormData] = useState<Vehicle>(vehicle);
  const [errors, setErrors] =
    useState<Omit<VehicleUpdateRequest, "contractTenantId" | "id">>(
      errorInitialState
    );

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { tenantName, roomName, ...sendData } = formData;
    onSave(sendData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-scale p-6">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Motorbike className="h-6 w-6 mr-2 text-green-600" />
            Sửa phương tiện gửi trọ
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X />
          </button>
        </div>
        <ModalInput
          label="Người sở hữu"
          name=""
          value={`Thuộc ${vehicle.tenantName} tại phòng ${vehicle.roomName}`}
          readOnly
        />
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 space-y-4 max-h-[75vh] overflow-y-auto pr-2"
        >
          <ModalInput
            label="Loại phương tiện"
            name="type"
            value={formData.type}
            onChange={handleChange}
            placeholder="Xe máy"
            required
            error={errors.type}
          />
          <ModalInput
            label="Màu phương tiện"
            name="color"
            value={formData.color}
            onChange={handleChange}
            placeholder="Xe dream trắng"
            required
            error={errors.color}
          />
          <ModalInput
            label="Biển số xe"
            name="plateNumber"
            value={formData.plateNumber}
            onChange={handleChange}
            placeholder="34B198765"
            required
            error={errors.plateNumber}
          />
          <button
            type="submit"
            className="py-2 px-5 ml-auto mt-5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition shadow-md"
          >
            Xác nhận sửa
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateVehicleModal;
