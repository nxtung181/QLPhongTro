import React, { useState, useEffect, useMemo } from "react";
import { X, Plus, Check } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";
import ComboboxInput from "../../../components/common/ComboboxInput";

import type {
  ContractRequest,
  ContractService,
} from "../../../features/contract/Contract";
import type { Room } from "../../../features/room/Room";
import type { Service } from "../../../features/service/Service";
import { useAppDispatch, useAppSelector } from "../../../hooks/hooks";
import { fetchRoomServices } from "../../../features/service/serviceSlice";
import { isUtilityService } from "../../../utils/utilityFunc";

interface AddContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contract: ContractRequest) => void;
  apartmentId: number;
  rooms: Room[];
  allApartmentServices: Service[];
}

interface ContractFormState extends Omit<ContractRequest, "apartmentId"> {
  rentPeriod: number | string;
  rentalPrice: number | string;
  deposit: number | string;
}

const getTodayString = () => new Date().toISOString().split("T")[0];

const getInitialState = (): ContractFormState => ({
  roomId: 0,
  roomName: "",
  representative: {
    name: "",
    phone: "",
    citizenId: "",
  },
  startDate: getTodayString(),
  rentPeriod: 12,
  endDate: "",
  rentalPrice: "",
  deposit: "",
  note: "",
  status: "",
  contractType: "fixed",
  services: [],
});

const AddContractModal: React.FC<AddContractModalProps> = ({
  isOpen,
  onClose,
  onSave,
  apartmentId,
  rooms,
  allApartmentServices,
}) => {
  const dispatch = useAppDispatch();
  const { roomWithServices } = useAppSelector((state) => state.service);

  const [formData, setFormData] = useState<ContractFormState>(
    getInitialState()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const [selectedServiceIdToAdd, setSelectedServiceIdToAdd] =
    useState<string>("");

  useEffect(() => {
    if (isOpen && apartmentId && roomWithServices.length === 0) {
      dispatch(fetchRoomServices({ apartmentId, status: "active" }));
    }
  }, [isOpen, apartmentId, dispatch, roomWithServices.length]);

  const availableRooms = useMemo(() => {
    return rooms.filter((room) => room.status === "available");
  }, [rooms]);

  useEffect(() => {
    const todayStr = getTodayString();
    const newStatus = formData.startDate > todayStr ? "reserved" : "active";

    let newEndDate = formData.endDate;
    if (formData.startDate && Number(formData.rentPeriod) > 0) {
      const start = new Date(formData.startDate);
      start.setMonth(start.getMonth() + Number(formData.rentPeriod));
      start.setDate(start.getDate() - 1);
      newEndDate = start.toISOString().split("T")[0];
    }

    setFormData((prev) => {
      if (prev.endDate === newEndDate && prev.status === newStatus) {
        return prev;
      }
      return { ...prev, endDate: newEndDate, status: newStatus };
    });
  }, [formData.startDate, formData.rentPeriod]);

s  useEffect(() => {
    if (selectedRoom) {
      const price = selectedRoom.price;
      const roomServiceData = roomWithServices.find(
        (r) => r.roomId === selectedRoom.id
      );
      let initialServices: ContractService[] = [];

      if (roomServiceData && roomServiceData.roomServices) {
        initialServices = roomServiceData.roomServices.map((rs) => ({
          serviceId: rs.serviceId,
          name: rs.name,
          unit: rs.unit,
          price: rs.price,
          quantity: 1,
        }));
      }

      setFormData((prev) => ({
        ...prev,
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        rentalPrice: price,
        services: initialServices,
      }));

      if (errors.roomId)
        setErrors((prev) => {
          const n = { ...prev };
          delete n.roomId;
          return n;
        });
    } else {
      setFormData((prev) => ({
        ...prev,
        roomId: 0,
        roomName: "",
        rentalPrice: "",
        services: [],
      }));
    }
  }, [selectedRoom, roomWithServices]);

  const unassignedServices = useMemo(() => {
    return allApartmentServices.filter(
      (s) => !formData.services.some((added) => added.serviceId === s.id)
    );
  }, [allApartmentServices, formData.services]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({
        ...prev,
        contractType: checked ? "auto" : "fixed",
      }));
      return;
    }
    if (errors[name])
      setErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (errors[name])
      setErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    setFormData((prev) => ({
      ...prev,
      representative: { ...prev.representative, [name]: value },
    }));
  };

  const handleAddService = () => {
    const serviceToAdd = allApartmentServices.find(
      (s) => s.id === Number(selectedServiceIdToAdd)
    );
    if (serviceToAdd) {
      const newService: ContractService = {
        serviceId: serviceToAdd.id,
        name: serviceToAdd.name,
        unit: serviceToAdd.unit,
        price: 0,
        quantity: 1,
      };
      setFormData((prev) => ({
        ...prev,
        services: [...prev.services, newService],
      }));
      setSelectedServiceIdToAdd("");
    }
  };

  const handleRemoveService = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.serviceId !== id),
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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.roomId) newErrors.roomId = "Vui lòng chọn phòng";
    if (!formData.representative.name.trim())
      newErrors.name = "Nhập tên người đại diện";

    const phoneRegex = /^0\d{9}$/;
    if (!formData.representative.phone.trim()) newErrors.phone = "Nhập SĐT";
    else if (!phoneRegex.test(formData.representative.phone))
      newErrors.phone = "SĐT không hợp lệ";

    if (Number(formData.rentPeriod) <= 0) newErrors.rentPeriod = "Thời hạn > 0";
    if (!formData.startDate) newErrors.startDate = "Chọn ngày bắt đầu";
    if (formData.rentalPrice === "") newErrors.rentalPrice = "Nhập giá thuê";
    if (formData.deposit === "") newErrors.deposit = "Nhập tiền cọc";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        roomId: Number(formData.roomId),
        rentPeriod: Number(formData.rentPeriod),
        rentalPrice: Number(formData.rentalPrice),
        deposit: Number(formData.deposit),
      });
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData(getInitialState());
    setSelectedRoom(null);
    setErrors({});
    onClose();
  };

  const handleServiceInitialIndexChange = (id: number, val: string) => {
    const numVal = val === "" ? 0 : Number(val);
    setFormData((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.serviceId === id ? { ...s, initialIndex: numVal } : s
      ),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 transform transition-all duration-300 animate-scaleIn">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-2xl font-semibold text-gray-800">
            Tạo hợp đồng mới
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2">
            {/* 1. CHỌN PHÒNG (Dùng ComboboxInput) */}
            <section className="bg-green-50 p-4 rounded-lg border border-green-100">
              <h4 className="text-sm font-bold text-green-800 uppercase mb-3">
                1. Chọn phòng
              </h4>

              <ComboboxInput
                label="Chọn phòng trống"
                value={selectedRoom}
                onChange={setSelectedRoom}
                options={availableRooms}
                displayValue={(room) => `${room.name} (Tầng ${room.floor})`}
                placeholder={
                  availableRooms.length === 0
                    ? "Hết phòng trống!"
                    : "Tìm phòng trống..."
                }
                disabled={availableRooms.length === 0}
                error={errors.roomId}
                required
                disabledReason={
                  availableRooms.length === 0
                    ? `Không còn phòng nào ở
                  trạng thái "Trống".`
                    : undefined
                }
              />
            </section>

            {/* 2. NGƯỜI ĐẠI DIỆN */}
            <section>
              <h4 className="text-sm font-bold text-gray-700 uppercase mb-3">
                2. Người đại diện
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ModalInput
                  label="Họ và tên"
                  name="name"
                  value={formData.representative.name}
                  onChange={handleRepChange}
                  placeholder="Nguyễn Văn A"
                  required
                  error={errors.name}
                />
                <ModalInput
                  label="Số điện thoại"
                  name="phone"
                  value={formData.representative.phone}
                  onChange={handleRepChange}
                  placeholder="09..."
                  required
                  error={errors.phone}
                />
              </div>
            </section>

            {/* 3. THỜI HẠN & TÀI CHÍNH */}
            <section>
              <h4 className="text-sm font-bold text-gray-700 uppercase mb-3">
                3. Thời hạn & Tài chính
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ModalInput
                  label="Thời hạn (tháng)"
                  name="rentPeriod"
                  mode="number"
                  value={formData.rentPeriod}
                  onChange={handleChange}
                  required
                  error={errors.rentPeriod}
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
                  label="Ngày bắt đầu"
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  error={errors.startDate}
                />
                <ModalInput
                  label="Ngày kết thúc (Dự kiến)"
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  readOnly
                  className="bg-gray-100 text-gray-500"
                />
                <ModalInput
                  label="Tiền thuê / tháng"
                  name="rentalPrice"
                  mode="currency"
                  value={formData.rentalPrice}
                  onChange={handleChange}
                  required
                  error={errors.rentalPrice}
                  placeholder="0"
                />
                <ModalInput
                  label="Tiền cọc"
                  name="deposit"
                  mode="currency"
                  value={formData.deposit}
                  onChange={handleChange}
                  required
                  error={errors.deposit}
                  placeholder="0"
                />
              </div>
            </section>

            {/* 4. DỊCH VỤ */}
            <section className="border-t pt-4">
              <h4 className="text-sm font-bold text-gray-700 uppercase mb-3 flex justify-between">
                4. Dịch vụ đi kèm{" "}
                <span className="text-xs font-normal text-gray-500 normal-case">
                  (Tự động lấy từ cấu hình phòng)
                </span>
              </h4>

              {/* List Service */}
              <div className="space-y-3 mb-3">
                {formData.services.map((service) => {
                  const needsIndex = isUtilityService(service.unit);
                  return (
                    <div
                      key={service.serviceId}
                      className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-50 p-3 rounded border border-gray-200 gap-3"
                    >
                      {/* Tên dịch vụ */}
                      <div className="flex-1">
                        <span className="font-medium text-gray-800">
                          {service.name}
                        </span>
                        <span className="text-xs text-gray-500 ml-2 bg-white px-1.5 py-0.5 rounded border">
                          {service.unit}
                        </span>
                      </div>

                      {/* Input Giá & Chỉ số đầu */}
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        {/* [MỚI] Input Chỉ số đầu (Chỉ hiện nếu là Điện/Nước) */}
                        {needsIndex && (
                          <div className="w-24">
                            <ModalInput
                              label="Chỉ số đầu"
                              name={`initialIndex-${service.serviceId}`}
                              type="number"
                              value={service.initialIndex || 0}
                              onChange={(e) =>
                                handleServiceInitialIndexChange(
                                  service.serviceId,
                                  e.target.value
                                )
                              }
                              className="mb-0"
                              placeholder="0"
                            />
                          </div>
                        )}

                        {/* Input Giá */}
                        <div className="w-32">
                          <ModalInput
                            label="Đơn giá"
                            name={`price-${service.serviceId}`}
                            mode="currency"
                            value={service.price}
                            onChange={(e) =>
                              handleServicePriceChange(
                                service.serviceId,
                                e.target.value
                              )
                            }
                            className="mb-0"
                            placeholder="VNĐ"
                          />
                        </div>

                        {/* Nút Xóa */}
                        <button
                          type="button"
                          onClick={() => handleRemoveService(service.serviceId)}
                          className="text-red-500 hover:bg-red-100 p-2 rounded-full transition mt-6 sm:mt-0 self-end sm:self-center"
                          title="Xóa dịch vụ"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {formData.services.length === 0 && (
                  <p className="text-sm text-gray-400 italic text-center py-2">
                    Chưa có dịch vụ nào.
                  </p>
                )}
              </div>

              {/* Add Service */}
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div className="flex-grow relative">
                    <select
                      value={selectedServiceIdToAdd}
                      onChange={(e) =>
                        setSelectedServiceIdToAdd(e.target.value)
                      }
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
                    disabled={!selectedServiceIdToAdd}
                    className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg shadow-sm transition-all duration-200 ${
                      !selectedServiceIdToAdd
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-green-600 text-white hover:bg-green-700 hover:shadow hover:-translate-y-0.5"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm</span>
                  </button>
                </div>
                {unassignedServices.length === 0 &&
                  formData.services.length > 0 && (
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Đã chọn tất cả dịch vụ khả
                      dụng.
                    </p>
                  )}
              </div>
            </section>

            {/* 5. GHI CHÚ */}
            <section>
              <ModalInput
                label="Ghi chú"
                name="note"
                type="textarea"
                value={formData.note}
                onChange={handleChange}
                placeholder="Ghi chú thêm..."
              />
            </section>
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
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
              Lưu hợp đồng
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddContractModal;
