import React, { useMemo } from "react";
import {
  Banknote,
  TrendingDown,
  Scale,
  Hammer,
  AlertCircle,
} from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { Room } from "../../../features/room/Room";
import StatCard from "../../../components/common/StatCard";

interface RoomStatsProps {
  rooms: Room[];
}

const RoomStats: React.FC<RoomStatsProps> = ({ rooms }) => {
  const stats = useMemo(() => {
    const currentRevenue = rooms
      .filter((r) => r.status === "occupied")
      .reduce((sum, r) => sum + r.price, 0);

    const totalDebt = rooms.reduce((sum, r) => sum + (r.debt || 0), 0);
    const lostRevenue = rooms
      .filter((r) => r.status === "available" || r.status === "maintenance")
      .reduce((sum, r) => sum + r.price, 0);

    const totalCapacity = rooms.reduce(
      (sum, r) => sum + (r.maxOccupancy || 0),
      0
    );
    const actualPeople = rooms.reduce(
      (sum, r) => sum + (r.stayingPeople || 0),
      0
    );
    const utilizationRate =
      totalCapacity > 0 ? Math.round((actualPeople / totalCapacity) * 100) : 0;

    const maintenanceCount = rooms.filter(
      (r) => r.status === "maintenance"
    ).length;
    const reservedCount = rooms.filter((r) => r.status === "reserved").length;

    return {
      currentRevenue,
      totalDebt,
      lostRevenue,
      utilizationRate,
      actualPeople,
      totalCapacity,
      maintenanceCount,
      reservedCount,
    };
  }, [rooms]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Dòng tiền & Nợ"
        icon={Banknote}
        colorClass={stats.totalDebt > 0 ? "text-orange-600" : "text-green-600"}
        bgClass={stats.totalDebt > 0 ? "bg-orange-50" : "bg-green-50"}
      >
        <div className="flex flex-col">
          <span className="text-xl font-bold text-gray-800">
            {formatCurrency(stats.currentRevenue)}
            <span className="text-xs font-normal text-gray-400 ml-1">
              /tháng
            </span>
          </span>

          <div className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-2 text-sm">
            {stats.totalDebt > 0 ? (
              <>
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-red-600 font-medium">
                  Đang nợ: {formatCurrency(stats.totalDebt)}
                </span>
              </>
            ) : (
              <span className="text-green-600 font-medium">
                Không có nợ xấu
              </span>
            )}
          </div>
        </div>
      </StatCard>

      <StatCard
        title="Thất thoát tiềm năng"
        icon={TrendingDown}
        colorClass="text-red-600"
        bgClass="bg-red-50"
      >
        <div className="flex items-end gap-2">
          <span className="text-xl font-bold text-red-600">
            {formatCurrency(stats.lostRevenue)}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Số tiền đang bị "bốc hơi" mỗi tháng do phòng trống hoặc bảo trì.
        </p>
      </StatCard>

      <StatCard
        title="Mật độ cư trú"
        icon={Scale}
        colorClass="text-green-600"
        bgClass="bg-green-50"
      >
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-800">
            {stats.utilizationRate}%
          </span>
          <span className="text-xs text-gray-500 mb-1">công suất</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3">
          <div
            className="bg-green-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(stats.utilizationRate, 100)}%` }}
          ></div>
        </div>
        <p className="text-xs text-gray-400 mt-1 text-right">
          {stats.actualPeople} / {stats.totalCapacity} người
        </p>
      </StatCard>

      <StatCard
        title="Trạng thái vận hành"
        icon={Hammer}
        colorClass="text-gray-600"
        bgClass="bg-gray-100"
      >
        <div className="space-y-2 mt-1">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Đang bảo trì</span>
            <span
              className={`font-bold ${
                stats.maintenanceCount > 0 ? "text-red-600" : "text-gray-800"
              }`}
            >
              {stats.maintenanceCount} phòng
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Đã đặt cọc (Sắp vào)</span>
            <span className="font-bold text-blue-600">
              {stats.reservedCount} phòng
            </span>
          </div>
        </div>
      </StatCard>
    </div>
  );
};

export default RoomStats;
