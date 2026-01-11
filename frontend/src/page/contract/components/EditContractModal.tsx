import React, { useState, useEffect, useMemo } from "react";
import { X, Plus, AlertCircle } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";

import type {
  ContractRequest,
  ContractService,
  Contract,
} from "../../../features/contract/Contract";
import type { Room } from "../../../features/room/Room";
import type { Service } from "../../../features/service/Service";
import { useAppSelector } from "../../../hooks/hooks";
interface Tenant {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  citizenId?: string;
  isMain?: number;
  roomId?: number;
  status?: string;
}

interface EditContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    contractData: Omit<ContractRequest, "apartmentId"> & { id: number }
  ) => void;
  contract: Contract;
  rooms: Room[];
  allApartmentServices: Service[];
  apartmentId: number;
  tenantsForContract?: Tenant[];
}

interface ContractFormState extends Omit<ContractRequest, "apartmentId"> {
  rentPeriod: number | string;
  rentalPrice: number | string;
  deposit: number | string;
}

const getTodayString = () => new Date().toISOString().split("T")[0];

const mapContractToFormData = (
  contract: Contract,
  rooms: Room[]
): ContractFormState => {
  const linkedRoom = rooms.find((r) => r.id === contract.roomId);
  return {
    roomId: contract.roomId || 0,
    roomName: contract.roomName || linkedRoom?.name || "",
    representative: {
      tenantId: contract.tenantId ?? 0,
      name: contract.tenantName || "",
      phone: contract.tenantPhone || "",
      citizenId: contract.tenantCitizenId || "",
    },
    services: Array.isArray(contract.services)
      ? contract.services.map((s: any) => ({
          serviceId: s.serviceId || s.id,
          name: s.name || s.serviceName || "",
          unit: s.unit || "",
          price: Number(s.price || s.servicePrice || 0),
          quantity: s.quantity || 1,
        }))
      : [],
    startDate: contract.startDate
      ? contract.startDate.split("T")[0]
      : getTodayString(),
    endDate: contract.endDate ? contract.endDate.split("T")[0] : "",
    contractType: contract.contractType || "fixed",
    rentPeriod: contract.rentPeriod || 12,
    rentalPrice:
      contract.rentalPrice && Number(contract.rentalPrice) > 0
        ? Number(contract.rentalPrice)
        : linkedRoom
        ? Number((linkedRoom as any).price ?? 0)
        : 0,
    deposit: contract.deposit ? Number(contract.deposit) : 0,
    status: contract.status || "active",
    note: contract.note || "",
  };
};

const EditContractModal: React.FC<EditContractModalProps> = ({
  isOpen,
  onClose,
  onSave,
  contract,
  rooms,
  allApartmentServices,
  tenantsForContract = [],
}) => {
  const { roomWithServices = [] } = useAppSelector((state) => state.service);

  const [formData, setFormData] = useState<ContractFormState>(() =>
    mapContractToFormData(contract, rooms)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedNewServiceId, setSelectedNewServiceId] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      const initialState = mapContractToFormData(contract, rooms);
      const roomServiceData = roomWithServices.find(
        (r) => r.roomId === contract.roomId
      );
      if (initialState.services.length === 0 && roomServiceData?.roomServices) {
        initialState.services = roomServiceData.roomServices.map((rs) => ({
          serviceId: rs.serviceId,
          name: rs.name,
          unit: rs.unit,
          price: rs.price,
          quantity: 1,
        }));
      }
      setFormData(initialState);
      setErrors({});
    }
  }, [isOpen, contract, rooms, roomWithServices]);

  const tenantsInRoom = useMemo(() => {
    return (tenantsForContract || []).filter(
      (t) => t.roomId === formData.roomId || typeof t.roomId === "undefined"
    );
  }, [tenantsForContract, formData.roomId]);

  useEffect(() => {
    if (formData.startDate && Number(formData.rentPeriod) > 0) {
      const start = new Date(formData.startDate);
      start.setMonth(start.getMonth() + Number(formData.rentPeriod));
      start.setDate(start.getDate() - 1);
      const endDateString = start.toISOString().split("T")[0];
      if (endDateString !== formData.endDate)
        setFormData((prev) => ({ ...prev, endDate: endDateString }));
    }
  }, [formData.startDate, formData.rentPeriod]);

  const unassignedServices = useMemo(() => {
    return allApartmentServices.filter(
      (s) => !formData.services.some((ms) => ms.serviceId === s.id)
    );
  }, [allApartmentServices, formData.services]);

  if (!isOpen) return null;

  const handleSelectRepresentative = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const tenantId = Number(e.target.value);
    const tenant = tenantsInRoom.find((t) => t.id === tenantId);
    if (tenant) {
      setFormData((prev) => ({
        ...prev,
        representative: {
          tenantId: tenant.id,
          name: tenant.name,
          phone: tenant.phone || "",
          citizenId: tenant.citizenId || "",
          ...(tenant.email ? { email: tenant.email } : {}),
        },
      }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (errors[name]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      if (name === "contractType")
        setFormData((prev) => ({
          ...prev,
          contractType: checked ? "auto" : "fixed",
        }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      representative: { ...prev.representative, [name]: value },
    }));
  };

  const handleServicePriceChange = (id: number, val: string) => {
    const numVal = val === "" ? 0 : Number(val);
    setFormData((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.serviceId === id ? { ...s, price: numVal } : s
      ),
    }));
  };

  const handleRemoveService = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.serviceId !== id),
    }));
  };

  const handleAddService = () => {
    const serviceToAdd = allApartmentServices.find(
      (s) => s.id === Number(selectedNewServiceId)
    );
    if (serviceToAdd) {
      const newService: ContractService = {
        serviceId: serviceToAdd.id,
        name: serviceToAdd.name,
        unit: serviceToAdd.unit,
        quantity: 1,
      };
      setFormData((prev) => ({
        ...prev,
        services: [...prev.services, newService],
      }));
      setSelectedNewServiceId("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.representative.name) {
      setErrors({ name: "Nhập tên" });
      return;
    }

    const payload: Omit<ContractRequest, "apartmentId"> & { id: number } = {
      id: contract.id,
      roomId: formData.roomId,
      roomName: formData.roomName,
      representative: {
        ...(formData.representative as any),
      } as any,
      mainTenantId:
        (formData.representative as any).tenantId ??
        (formData as any).mainTenantId ??
        0,
      services: formData.services.map((s) => ({
        serviceId: s.serviceId,
        price: Number(s.price),
        quantity: s.quantity ?? 1,
      })),
      startDate: formData.startDate,
      endDate: formData.endDate,
      contractType: formData.contractType,
      rentPeriod: Number(formData.rentPeriod),
      rentalPrice: Number(formData.rentalPrice),
      deposit: Number(formData.deposit),
      status: formData.status,
      note: formData.note,
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            ✏️ Cập nhật hợp đồng
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2">
            {/* 1. Thông tin Phòng */}
            <section className="bg-gray-50 p-3 rounded border border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-lg font-bold text-green-700">
                    {formData.roomName}
                  </p>
                  <p className="text-xs text-gray-500">
                    Hợp đồng #{contract.id}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-700">
                    Ngày bắt đầu: {formData.startDate}
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Người đại diện */}
            <section>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-green-700">
                  2. Người đại diện
                </h4>
                {tenantsInRoom.length > 0 && (
                  <select
                    className="text-sm border border-gray-300 rounded p-1 bg-white"
                    onChange={handleSelectRepresentative}
                    value={(formData.representative as any).tenantId || ""}
                  >
                    <option value="">-- Chọn người đại diện --</option>
                    {tenantsInRoom.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-white relative">
                {tenantsInRoom.length === 0 && (
                  <div className="absolute top-2 right-2 text-xs text-orange-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Phòng chưa có người
                  </div>
                )}
                <ModalInput
                  label="Họ và tên"
                  name="name"
                  value={formData.representative.name}
                  onChange={handleRepChange}
                  required
                  error={errors.name}
                  readOnly
                />
                <ModalInput
                  label="Số điện thoại"
                  name="phone"
                  value={formData.representative.phone}
                  onChange={handleRepChange}
                  required
                  error={errors.phone}
                  readOnly
                />
              </div>
            </section>

            {/* rest same as before... (financial, services, note) */}
            <section>
              <h4 className="text-lg font-semibold text-green-700 mb-2">
                3. Gia hạn & Tài chính
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ModalInput
                  label="Thời hạn (tháng)"
                  name="rentPeriod"
                  mode="number"
                  value={formData.rentPeriod}
                  onChange={handleChange}
                  required
                />
                <div className="flex items-end pb-3">
                  <ModalInput
                    label="Tự động gia hạn"
                    name="contractType"
                    type="checkbox"
                    checked={formData.contractType === "auto"}
                    onChange={handleChange}
                    className="mb-0"
                  />
                </div>
                <ModalInput
                  label="Ngày kết thúc (Dự kiến)"
                  name="endDate"
                  value={formData.endDate}
                  readOnly
                  className="bg-gray-100 text-green-600 font-medium"
                />
                <div></div>
                <ModalInput
                  label="Tiền thuê / tháng"
                  name="rentalPrice"
                  mode="currency"
                  value={formData.rentalPrice}
                  onChange={handleChange}
                  required
                />
                <ModalInput
                  label="Tiền cọc"
                  name="deposit"
                  mode="currency"
                  value={formData.deposit}
                  onChange={handleChange}
                  required
                />
              </div>
            </section>

            {/* Services */}
            <section className="border-t pt-4">
              <h4 className="text-lg font-semibold text-green-700 mb-2">
                4. Dịch vụ đi kèm
              </h4>
              <div className="space-y-3 mb-4">
                {formData.services.map((service) => (
                  <div
                    key={service.serviceId}
                    className="flex items-center justify-between bg-gray-50 p-2 rounded border border-gray-200"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-gray-800">
                        {service.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({service.unit})
                      </span>
                    </div>
                    <div className="w-40 mr-4">
                      <ModalInput
                        label=""
                        name="price"
                        mode="currency"
                        value={service.price}
                        onChange={(e) =>
                          handleServicePriceChange(
                            service.serviceId,
                            e.target.value
                          )
                        }
                        className="mb-0"
                        placeholder="Giá..."
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(service.serviceId)}
                      className="text-red-500 hover:bg-red-100 p-1.5 rounded-full transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-dashed border-gray-300">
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
                      <option value="">-- Chọn dịch vụ để thêm --</option>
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
                    className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg shadow-sm transition-all duration-200 ${
                      !selectedNewServiceId
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-green-600 text-white hover:bg-green-700 hover:shadow hover:-translate-y-0.5"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 5. Ghi chú */}
            <section>
              <h4 className="text-lg font-semibold text-green-700 mb-2">
                5. Ghi chú
              </h4>
              <ModalInput
                label="Ghi chú hợp đồng"
                name="note"
                type="textarea"
                value={formData.note}
                onChange={handleChange}
              />
            </section>
          </div>

          <div className="flex justify-end space-x-3 pt-5 border-t mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 shadow-lg"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditContractModal;
