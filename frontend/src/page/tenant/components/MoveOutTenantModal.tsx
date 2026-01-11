import React, { useState } from "react";
import { LogOut } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";
import type { Tenant } from "../../../features/tenant/Tenant";

interface MoveOutTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tenantId: number, leftAt: string) => void;
  tenant: Tenant | null;
}

const getTodayString = () => new Date().toISOString().split("T")[0];

const MoveOutTenantModal: React.FC<MoveOutTenantModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  tenant,
}) => {
  const [leftAt, setLeftAt] = useState(getTodayString());

  if (!isOpen || !tenant) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(tenant.id, leftAt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all scale-100 animate-scaleIn">
        <div className="flex items-center gap-3 mb-5 border-b pb-3">
          <div className="bg-orange-100 p-2 rounded-full">
            <LogOut className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Xác nhận rời đi</h3>
            <p className="text-sm text-gray-500">
              Người thuê:{" "}
              <span className="font-semibold text-green-600">
                {tenant.name}
              </span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
            <p className="text-sm text-gray-600 mb-3">
              Vui lòng chọn ngày khách chính thức trả phòng và rời đi.
            </p>

            <div className="relative">
              <ModalInput
                label="Ngày rời đi"
                name="leftAt"
                type="date"
                value={leftAt}
                onChange={(e) => setLeftAt(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition font-medium"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 shadow-md transition font-medium flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Xác nhận rời đi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MoveOutTenantModal;
