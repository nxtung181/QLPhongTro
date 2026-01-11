import React, { useMemo } from "react";
import { User, Key, AlertCircle, Clock, Hammer } from "lucide-react";
import type { Room } from "../../../features/room/Room";

interface RoomStatusMapProps {
  rooms: Room[];
}

const RoomStatusMap: React.FC<RoomStatusMapProps> = ({ rooms }) => {
  const floors = useMemo(() => {
    return [...new Set(rooms.map((r) => r.floor))].sort((a, b) => b - a);
  }, [rooms]);

  const getRoomStyle = (room: Room) => {
    if (room.status === "maintenance") {
      return {
        bg: "bg-gray-50",
        border: "border-gray-200 dashed",
        text: "text-gray-400",
        icon: <Hammer className="w-4 h-4" />,
        label: "Bảo trì",
      };
    }
    if (room.status === "reserved") {
      return {
        bg: "bg-amber-50",
        border: "border-amber-200",
        text: "text-amber-600",
        icon: <Clock className="w-4 h-4" />,
        label: "Đã cọc",
      };
    }
    if (room.status === "available" || room.status === "vacant") {
      return {
        bg: "bg-white",
        border: "border-emerald-300 border-dashed",
        text: "text-emerald-600",
        icon: <Key className="w-4 h-4" />,
        label: "Trống",
      };
    }
    if (room.debt && room.debt > 0) {
      return {
        bg: "bg-red-50",
        border: "border-red-200",
        text: "text-red-600",
        icon: <AlertCircle className="w-4 h-4" />,
        label: "Nợ tiền",
        value: room.debt,
      };
    }
    return {
      bg: "bg-indigo-50",
      border: "border-indigo-200",
      text: "text-indigo-600",
      icon: <User className="w-4 h-4" />,
      label: "Đang ở",
    };
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b bg-white sticky top-0 z-10 flex justify-between items-center">
        <h3 className="font-bold text-gray-800">Sơ đồ trạng thái</h3>
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Trống
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-red-500 rounded-full"></span> Nợ
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {floors.map((floor) => (
          <div key={floor} className="flex flex-col sm:flex-row gap-4">
            <div className="sm:w-16 flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-sm shadow-inner border border-slate-200">
                T{floor}
              </div>
            </div>

            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {rooms
                .filter((r) => r.floor === floor)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((room) => {
                  const style = getRoomStyle(room);
                  return (
                    <div
                      key={room.id}
                      className={`
                        relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 cursor-pointer
                        hover:shadow-md hover:-translate-y-1
                        ${style.bg} ${style.border}
                      `}
                      title={`${room.name} - ${style.label}`}
                    >
                      <span className={`font-bold text-sm mb-1 ${style.text}`}>
                        {room.name}
                      </span>

                      <div
                        className={`flex items-center gap-1 text-xs font-medium opacity-90 ${style.text}`}
                      >
                        {style.icon}
                        <span>
                          {style.value
                            ? `${(style.value / 1000).toFixed(0)}k`
                            : style.label}
                        </span>
                      </div>

                      {style.label === "Đang ở" && (
                        <div className="absolute top-2 right-2">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t bg-gray-50 flex flex-wrap gap-x-6 gap-y-2 justify-center text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border border-emerald-300 border-dashed bg-white flex items-center justify-center">
            <Key className="w-2.5 h-2.5 text-emerald-600" />
          </div>
          <span>Trống</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border border-indigo-200 bg-indigo-50 flex items-center justify-center">
            <User className="w-2.5 h-2.5 text-indigo-600" />
          </div>
          <span>Đang ở</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border border-red-200 bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-2.5 h-2.5 text-red-600" />
          </div>
          <span>Nợ tiền</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border border-amber-200 bg-amber-50 flex items-center justify-center">
            <Clock className="w-2.5 h-2.5 text-amber-600" />
          </div>
          <span>Đã cọc</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded border border-gray-200 dashed bg-gray-50 flex items-center justify-center">
            <Hammer className="w-2.5 h-2.5 text-gray-400" />
          </div>
          <span>Bảo trì</span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(RoomStatusMap);
