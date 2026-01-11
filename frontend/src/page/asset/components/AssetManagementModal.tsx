import React from "react";
import { X } from "lucide-react";
import RoomAssetManager from "./RoomAssetManager";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  roomId: number;
  apartmentId: number;
}

const AssetManagementModal: React.FC<Props> = ({
  isOpen,
  onClose,
  roomName,
  roomId,
  apartmentId,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[40] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 px-6 py-4 flex justify-between items-center text-white shrink-0">
          <div>
            <h3 className="font-bold text-lg">Quản lý tài sản</h3>
            <p className="text-sm text-green-100">
              Đang xem tài sản của: <strong>{roomName}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-full transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <RoomAssetManager roomId={roomId} apartmentId={apartmentId} />
        </div>
      </div>
    </div>
  );
};

export default AssetManagementModal;
