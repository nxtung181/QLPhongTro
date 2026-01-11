import React, { useState, useEffect } from "react";
import { Save, History, X } from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { UtilityReadingDetail } from "../../../features/utilityReading/UtilityReading";

interface EditAllReadingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  readings: UtilityReadingDetail[];
  onSave: (
    updatedReadings: {
      id: number;
      oldIndex: number;
      newIndex: number;
      pricePerUnit: number;
    }[]
  ) => void;
}

const EditAllReadingsModal: React.FC<EditAllReadingsModalProps> = ({
  isOpen,
  onClose,
  roomName,
  readings,
  onSave,
}) => {
  const [formData, setFormData] = useState<
    Record<number, { oldIndex: number; newIndex: number; price: number }>
  >({});
  const [errors, setErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    if (isOpen && readings) {
      const initData: any = {};
      readings.forEach((r) => {
        initData[r.id] = {
          oldIndex: r.oldIndex,
          newIndex: r.newIndex,
          price: r.price,
        };
      });
      setFormData(initData);
    }
  }, [isOpen, readings]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<number, string> = {};
    let isValid = true;

    readings.forEach((r) => {
      const current = formData[r.id];
      if (!current) return;

      if (current.newIndex === undefined || current.newIndex < 0) {
        newErrors[r.id] = "Chỉ số mới không hợp lệ";
        isValid = false;
      } else if (current.newIndex < current.oldIndex) {
        newErrors[r.id] = `Chỉ số mới phải >= ${current.oldIndex}`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (id: number, field: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
    if (errors[id]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[id];
        return n;
      });
    }
  };

  const handleSubmit = () => {
    if (validate()) {
      const payload = readings.map((r) => ({
        id: r.id,
        oldIndex: formData[r.id].oldIndex,
        newIndex: formData[r.id].newIndex,
        pricePerUnit: formData[r.id].price,
      }));
      onSave(payload);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-green-50 px-6 py-4 border-b border-green-100 flex justify-between items-center flex-shrink-0">
          <h3 className="text-xl font-bold text-green-800 flex items-center gap-2">
            Sửa chỉ số - {roomName}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid gap-6 md:grid-cols-2">
          {readings.map((reading) => {
            const current = formData[reading.id] || {
              oldIndex: 0,
              newIndex: 0,
              price: 0,
            };
            const usage = current.newIndex - current.oldIndex;
            const tempCost = usage * current.price;

            return (
              <div
                key={reading.id}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-gray-800">{reading.name}</h4>
                  <div className="bg-white px-2 py-1 rounded border text-xs font-medium text-gray-600 flex items-center gap-1">
                    <History className="w-3 h-3" />
                    {reading.unit}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Số cũ
                    </label>
                    <input
                      type="number"
                      className="w-full p-2 border rounded bg-white text-sm"
                      value={current.oldIndex}
                      onChange={(e) =>
                        handleChange(
                          reading.id,
                          "oldIndex",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1 font-bold">
                      Số mới
                    </label>
                    <input
                      type="number"
                      className={`w-full p-2 border rounded text-sm focus:ring-2 focus:ring-green-500 outline-none ${
                        errors[reading.id]
                          ? "border-red-500 bg-red-50"
                          : "border-green-300"
                      }`}
                      value={current.newIndex}
                      onChange={(e) =>
                        handleChange(
                          reading.id,
                          "newIndex",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Đơn giá
                    </label>
                    <input
                      type="number"
                      className="w-full p-2 border rounded bg-white text-sm"
                      value={current.price}
                      onChange={(e) =>
                        handleChange(
                          reading.id,
                          "price",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                </div>

                {errors[reading.id] && (
                  <p className="text-red-500 text-xs mb-2">
                    {errors[reading.id]}
                  </p>
                )}

                <div className="flex justify-between items-center text-sm border-t border-gray-200 pt-2 mt-2">
                  <span className="text-gray-600 text-xs">
                    Sử dụng: <b>{usage > 0 ? usage : 0}</b> {reading.unit}
                  </span>
                  <span className="font-bold text-green-700">
                    {formatCurrency(tempCost > 0 ? tempCost : 0)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
          >
            Hủy bỏ
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 shadow-md flex items-center gap-2 transition transform active:scale-95"
          >
            <Save className="w-4 h-4" /> Cập nhật tất cả
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditAllReadingsModal;
