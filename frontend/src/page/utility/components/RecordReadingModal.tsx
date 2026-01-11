import React, { useState, useEffect } from "react";
import {
  Save,
  AlertTriangle,
  History,
  FileWarning,
  X,
  Zap,
} from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { UtilityReadingPreFill } from "../../../features/utilityReading/UtilityReading";

interface RecordReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  services: UtilityReadingPreFill[];
  onSave: (
    readings: { serviceId: number; oldIndex: number; newIndex: number }[]
  ) => void;
}

interface ServiceReadingState {
  oldIndex: string | number;
  newIndex: string | number;
}

const RecordReadingModal: React.FC<RecordReadingModalProps> = ({
  isOpen,
  onClose,
  roomName,
  services = [],
  onSave,
}) => {
  const [readings, setReadings] = useState<Record<number, ServiceReadingState>>(
    {}
  );
  const [errors, setErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    if (isOpen) {
      const initData: Record<number, ServiceReadingState> = {};
      services.forEach((s) => {
        initData[s.roomServiceId] = {
          oldIndex: s.oldIndex ?? "",
          newIndex: "",
        };
      });
      setReadings(initData);
      setErrors({});
    }
  }, [isOpen, services]);

  if (!isOpen) return null;

  if (services.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center transform scale-100">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileWarning className="w-8 h-8 text-orange-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Chưa có dịch vụ
          </h3>
          <p className="text-gray-500 mb-6">
            Phòng <b>{roomName}</b> hiện tại không có dịch vụ nào cần ghi chỉ
            số.
          </p>
          <button
            onClick={onClose}
            className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-200 font-medium transition-colors"
          >
            Đóng lại
          </button>
        </div>
      </div>
    );
  }

  const validate = () => {
    const newErrors: Record<number, string> = {};
    let isValid = true;

    services.forEach((s) => {
      const current = readings[s.roomServiceId] || {
        oldIndex: "",
        newIndex: "",
      };

      const oldValNum = Number(current.oldIndex);
      const newValNum = Number(current.newIndex);

      if (oldValNum === 0 || oldValNum === undefined || oldValNum === null) {
        newErrors[s.roomServiceId] = "Nhập chỉ số cũ";
        isValid = false;
        return;
      }
      if (newValNum === 0 || newValNum === undefined || newValNum === null) {
        newErrors[s.roomServiceId] = "Nhập chỉ số mới";
        isValid = false;
        return;
      }
      if (newValNum < oldValNum) {
        newErrors[s.roomServiceId] = `Phải >= ${oldValNum}`;
        isValid = false;
        return;
      }
    });
    setErrors(newErrors);
    return isValid;
  };

  const handleInputChange = (
    serviceId: number,
    field: "oldIndex" | "newIndex",
    value: string
  ) => {
    setReadings((prev) => ({
      ...prev,
      [serviceId]: { ...prev[serviceId], [field]: value },
    }));
    if (errors[serviceId]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[serviceId];
        return newErrs;
      });
    }
  };

  const handleSubmit = () => {
    if (validate()) {
      const payload = services.map((s) => {
        const current = readings[s.roomServiceId];
        return {
          serviceId: s.roomServiceId,
          oldIndex: Number(current.oldIndex),
          newIndex: Number(current.newIndex),
        };
      });
      onSave(payload);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col animate-scaleIn overflow-hidden">
        <div className="bg-white px-6 py-5 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
          <div>
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500 fill-yellow-500" />
              Ghi chỉ số - <span className="text-green-600">{roomName}</span>
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Cập nhật số điện, nước tháng này
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto bg-gray-50/50 flex-1">
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
            {services.map((service) => {
              const currentData = readings[service.roomServiceId] || {
                oldIndex: "",
                newIndex: "",
              };

              const oldValNum = Number(currentData.oldIndex || 0);
              const newValNum = Number(currentData.newIndex || 0);

              const isMissingOldIndex =
                currentData.oldIndex === "" ||
                currentData.oldIndex === null ||
                currentData.oldIndex === undefined;

              const usage =
                !isMissingOldIndex && newValNum >= oldValNum
                  ? newValNum - oldValNum
                  : 0;
              const tempCost = usage * service.price;

              return (
                <div
                  key={service.roomServiceId}
                  className={`rounded-2xl p-5 border-2 shadow-sm transition-all duration-200 hover:shadow-md bg-white flex flex-col justify-between ${
                    isMissingOldIndex
                      ? "border-yellow-300 ring-4 ring-yellow-50"
                      : "border-transparent ring-1 ring-gray-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-5">
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg">
                        {service.serviceName}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium text-gray-600">
                          {formatCurrency(service.price)} / {service.unit}
                        </span>
                      </div>
                    </div>

                    {isMissingOldIndex && (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-yellow-700 bg-yellow-100 px-3 py-1.5 rounded-full animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" /> Nhập số cũ
                      </span>
                    )}
                  </div>

                  <div className="flex gap-4 mb-4 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">
                        SỐ CŨ
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          className={`w-full pl-3 pr-3 py-2.5 border rounded-xl text-base focus:outline-none focus:ring-2 transition font-medium ${
                            isMissingOldIndex
                              ? "border-yellow-400 bg-yellow-50 text-yellow-900 focus:ring-yellow-200"
                              : "border-gray-200 bg-gray-50 text-gray-500 focus:ring-gray-200"
                          }`}
                          placeholder="0"
                          value={currentData.oldIndex}
                          onChange={(e) =>
                            handleInputChange(
                              service.roomServiceId,
                              "oldIndex",
                              e.target.value
                            )
                          }
                        />
                        <History className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    <div className="pb-3 text-gray-300">➜</div>

                    <div className="flex-1">
                      <label className="block text-xs font-bold text-green-600 mb-1.5 ml-1">
                        SỐ MỚI
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          className={`w-full pl-3 pr-3 py-2.5 border-2 rounded-xl text-lg font-bold text-gray-900 focus:outline-none focus:ring-4 transition ${
                            errors[service.roomServiceId] && !isMissingOldIndex
                              ? "border-red-500 bg-red-50 focus:ring-red-100"
                              : "border-green-500 focus:border-green-600 focus:ring-green-100 bg-white"
                          }`}
                          placeholder="Nhập..."
                          value={currentData.newIndex}
                          onChange={(e) =>
                            handleInputChange(
                              service.roomServiceId,
                              "newIndex",
                              e.target.value
                            )
                          }
                          autoFocus={true}
                        />
                      </div>
                    </div>
                  </div>

                  {errors[service.roomServiceId] && (
                    <div className="mb-3 p-2 bg-red-50 border border-red-100 rounded-lg text-red-600 text-xs font-medium flex items-center justify-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />{" "}
                      {errors[service.roomServiceId]}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-dashed border-gray-200 flex justify-between items-end">
                    <div>
                      <p className="text-xs text-gray-500 font-medium uppercase">
                        Sử dụng
                      </p>
                      <p className="text-gray-900 font-semibold text-lg">
                        {usage}{" "}
                        <span className="text-sm font-normal text-gray-500">
                          {service.unit}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 font-medium uppercase">
                        Thành tiền
                      </p>
                      <p className="text-green-600 font-bold text-xl">
                        {formatCurrency(tempCost)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="px-8 py-5 bg-white border-t border-gray-100 flex justify-end gap-4 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition active:scale-95"
          >
            Hủy bỏ
          </button>
          <button
            onClick={handleSubmit}
            className="px-8 py-2.5 rounded-xl bg-green-600 text-white font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition transform active:scale-95 flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Lưu tất cả
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecordReadingModal;
