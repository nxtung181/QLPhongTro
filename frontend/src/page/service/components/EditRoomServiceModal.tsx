import React, { useState, useEffect, useMemo } from "react";
import type {
  Service,
  RoomWithServices,
  RoomService,
} from "../../../features/service/Service";
import { X, Plus, Check } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";

interface EditRoomServicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roomId: number, services: RoomService[]) => void;
  room: RoomWithServices | null;
  allApartmentServices: Service[];
}

const EditRoomServicesModal: React.FC<EditRoomServicesModalProps> = ({
  isOpen,
  onClose,
  onSave,
  room,
  allApartmentServices,
}) => {
  const [managedServices, setManagedServices] = useState<RoomService[]>([]);
  const [selectedNewServiceId, setSelectedNewServiceId] = useState<string>("");

  useEffect(() => {
    if (room) {
      setManagedServices(room.roomServices.map((s) => ({ ...s })));
    } else {
      setManagedServices([]);
    }
  }, [room]);

  const unassignedServices = useMemo(() => {
    return allApartmentServices.filter(
      (service) => !managedServices.some((ms) => ms.serviceId === service.id)
    );
  }, [allApartmentServices, managedServices]);

  if (!isOpen || !room) return null;


  const handleServiceChange = (
    serviceId: number,
    field: "price",
    value: string
  ) => {
    const numericValue = Number(value) || 0;

    setManagedServices((prev) =>
      prev.map((s) => {
        if (s.serviceId === serviceId) {
          return { ...s, [field]: numericValue };
        }
        return s;
      })
    );
  };

  const handleRemoveService = (serviceId: number) => {
    setManagedServices((prev) => prev.filter((s) => s.serviceId !== serviceId));
  };

  const handleAddService = () => {
    if (!selectedNewServiceId) return;

    const serviceToAdd = allApartmentServices.find(
      (s) => s.id === Number(selectedNewServiceId)
    );
    if (!serviceToAdd) return;

    const newManagedService: RoomService = {
      roomServiceId: 0,
      serviceId: serviceToAdd.id,
      name: serviceToAdd.name,
      unit: serviceToAdd.unit,
      price: 0,
    };

    setManagedServices((prev) => [...prev, newManagedService]);
    setSelectedNewServiceId("");
  };

  const handleSave = () => {
    onSave(room.roomId, managedServices);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            Chỉnh sửa Dịch vụ - Phòng{" "}
            <span className="text-green-600">{room.roomName}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2 mb-4">
          {managedServices.map((service) => (
            <div
              key={service.serviceId}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200"
            >
              <div className="flex-1">
                <p className="font-medium text-gray-800">{service.name}</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-200 text-gray-700 mt-1">
                  {service.unit}
                </span>
              </div>

              <div className="w-40 mx-4">
                <ModalInput
                  label="Đơn giá"
                  name="price"
                  mode="currency"
                  value={service.price}
                  onChange={(e) =>
                    handleServiceChange(
                      service.serviceId,
                      "price",
                      e.target.value
                    )
                  }
                  className="mb-0"
                  placeholder="0"
                />
              </div>

              <button
                onClick={() => handleRemoveService(service.serviceId)}
                className="p-2 text-red-500 hover:bg-red-100 rounded-full transition"
                title="Xóa dịch vụ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}

          {managedServices.length === 0 && (
            <p className="text-center text-gray-500 py-8 italic">
              Phòng chưa có dịch vụ nào.
            </p>
          )}
        </div>

        <div className="p-3 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600">
              <Plus className="w-4 h-4" />
            </div>

            <div className="flex-grow relative">
              <select
                value={selectedNewServiceId}
                onChange={(e) => setSelectedNewServiceId(e.target.value)}
                className="block w-full p-2.5 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-green-500 focus:border-green-500 appearance-none transition-shadow shadow-sm"
              >
                <option value="">-- Chọn dịch vụ thêm --</option>
                {unassignedServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.unit})
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddService}
              disabled={!selectedNewServiceId}
              className={`
                        flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg shadow-sm transition-all duration-200
                        ${
                          !selectedNewServiceId
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-green-600 text-white hover:bg-green-700 hover:-translate-y-0.5"
                        }
                    `}
            >
              <Plus className="w-4 h-4" />
              <span>Thêm</span>
            </button>
          </div>
          {unassignedServices.length === 0 && managedServices.length > 0 && (
            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <Check className="w-3 h-3" /> Đã thêm tất cả dịch vụ.
            </p>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-5 border-t mt-6">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 shadow-lg"
          >
            Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditRoomServicesModal;
