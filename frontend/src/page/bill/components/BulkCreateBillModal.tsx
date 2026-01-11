import React, { useState, useEffect } from "react";
import { X, Loader2, Plus } from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { Room } from "../../../features/room/Room";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  month: number;
  year: number;
  rooms: Room[];
  onCreate: (roomIds: number[]) => Promise<void>;
}

const BulkCreateBillModal: React.FC<Props> = ({
  isOpen,
  onClose,
  month,
  year,
  rooms,
  onCreate,
}) => {
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedRoomIds(rooms.map((r) => r.id));
    }
  }, [isOpen, rooms]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRoomIds(rooms.map((r) => r.id));
    } else {
      setSelectedRoomIds([]);
    }
  };

  const handleSelectRoom = (roomId: number) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [...prev, roomId]
    );
  };

  const handleSubmit = async () => {
    if (selectedRoomIds.length === 0) return;
    setIsLoading(true);
    await onCreate(selectedRoomIds);
    setIsLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 px-6 py-4 flex justify-between items-center text-white shrink-0">
          <div>
            <h3 className="font-bold text-lg">
              Tạo hóa đơn tháng {month}/{year}
            </h3>
            <p className="text-sm text-green-100">
              Chọn phòng để tạo hóa đơn mới
            </p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-full transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body - List Rooms */}
        <div className="flex-1 overflow-y-auto p-0">
          {rooms.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              <p>Tất cả các phòng đã có hóa đơn trong tháng này.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 font-medium sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-3 w-12 text-center border-b">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer w-4 h-4"
                      checked={
                        selectedRoomIds.length === rooms.length &&
                        rooms.length > 0
                      }
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 border-b">Phòng</th>
                  <th className="px-4 py-3 border-b">Khách thuê</th>
                  <th className="px-4 py-3 border-b text-right">Giá phòng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rooms.map((room) => (
                  <tr
                    key={room.id}
                    className={`hover:bg-gray-50 transition cursor-pointer ${
                      selectedRoomIds.includes(room.id) ? "bg-green-50/40" : ""
                    }`}
                    onClick={() => handleSelectRoom(room.id)}
                  >
                    <td
                      className="px-6 py-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer w-4 h-4"
                        checked={selectedRoomIds.includes(room.id)}
                        onChange={() => handleSelectRoom(room.id)}
                      />
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-800">
                      {room.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {room.tenant || (
                        <span className="text-gray-400 italic">Trống</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-700">
                      {formatCurrency(room.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
          <div className="text-sm text-gray-600 font-medium">
            Đã chọn:{" "}
            <span className="text-green-700 font-bold">
              {selectedRoomIds.length}
            </span>{" "}
            phòng
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition"
            >
              Hủy
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading || selectedRoomIds.length === 0}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-md disabled:opacity-50 transition"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Tạo {selectedRoomIds.length > 0 ? selectedRoomIds.length : ""} Hóa
              đơn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkCreateBillModal;
