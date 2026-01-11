import { useEffect, useState } from "react";
import type {
  TenantInRoom,
  VehicleCreateRequest,
} from "../../../features/vehicle/Vehicle";
import { Motorbike, X } from "lucide-react";
import ComboboxInput from "../../../components/common/ComboboxInput";
import ModalInput from "../../../components/common/ModalInput";

interface createVehicleCreateProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicle: VehicleCreateRequest) => void;
  tenantList: TenantInRoom[];
}

const formInitialState: VehicleCreateRequest = {
  type: "",
  color: "",
  plateNumber: "",
  contractTenantId: 0,
};

const errorInitialState: Omit<VehicleCreateRequest, "contractTenantId"> = {
  type: "",
  color: "",
  plateNumber: "",
};

const CreateVehicleModal: React.FC<createVehicleCreateProps> = ({
  isOpen,
  onClose,
  onSave,
  tenantList,
}) => {
  const [formData, setFormData] =
    useState<VehicleCreateRequest>(formInitialState);
  const [selectedTenant, setSelectedTenant] = useState<TenantInRoom | null>(
    null
  );
  const [errors, setErrors] =
    useState<Record<string, string>>(errorInitialState);

  useEffect(() => {
    if (selectedTenant) {
      setFormData((prev) => ({
        ...prev,
        contractTenantId: selectedTenant.id,
      }));
    }
  }, [selectedTenant]);

  if (!isOpen) return null;

  const validate = (newFormData: VehicleCreateRequest) => {
    const NewErrors: Record<string, string> = {};
    if (!selectedTenant) NewErrors.tenant = "Vui lòng chọn người sở hữu.";
    if (!newFormData.color.trim()) NewErrors.color = "Vui lòng nhập màu xe.";
    if (!newFormData.plateNumber.trim())
      NewErrors.plateNumber = "Vui lòng nhập biển số xe.";
    if (!newFormData.type.trim()) NewErrors.type = "Vui lòng nhập loại xe.";

    setErrors(NewErrors);
    return Object.keys(NewErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    validate({ ...formData, [name]: value });

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate(formData)) {
      onSave(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-scale p-6">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Motorbike className="h-6 w-6 mr-2 text-green-600" />
            Thêm phương tiện gửi trọ
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X />
          </button>
        </div>
        <ComboboxInput
          label="Chọn người sở hữu phương tiện"
          value={selectedTenant}
          onChange={setSelectedTenant}
          options={tenantList}
          displayValue={(tenant) => `${tenant.tenantName}`}
          error={errors.tenant}
          required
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
            Thêm phương tiện
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateVehicleModal;
