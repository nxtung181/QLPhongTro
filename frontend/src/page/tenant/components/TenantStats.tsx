import React, { useMemo } from "react";
import { Users, MapPin, AlertTriangle, Clock, UserCheck } from "lucide-react";
import type { Tenant } from "../../../features/tenant/Tenant";
import StatCard from "../../../components/common/StatCard";

interface TenantStatsProps {
  tenants: Tenant[];
}

const TenantStats: React.FC<TenantStatsProps> = ({ tenants }) => {
  const stats = useMemo(() => {
    const activeTenants = tenants.filter((t) => t.status === "active");
    const totalActive = activeTenants.length;
    const missingInfoCount = activeTenants.filter(
      (t) => !t.citizenId || !t.phone
    ).length;

    const hometownMap: Record<string, number> = {};
    activeTenants.forEach((t) => {
      if (t.hometown) {
        const city = t.hometown.trim();
        hometownMap[city] = (hometownMap[city] || 0) + 1;
      }
    });

    const topHometowns = Object.entries(hometownMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));

    let totalAge = 0;
    let countAge = 0;
    const currentYear = new Date().getFullYear();

    activeTenants.forEach((t) => {
      if (t.birthOfDate) {
        const birthYear = new Date(t.birthOfDate).getFullYear();
        if (!isNaN(birthYear)) {
          totalAge += currentYear - birthYear;
          countAge++;
        }
      }
    });
    const avgAge = countAge > 0 ? Math.round(totalAge / countAge) : 0;


    let totalMonthsStayed = 0;
    const now = new Date();
    activeTenants.forEach((t) => {
      const joinDate = new Date(t.joinedAt);
      const months =
        (now.getFullYear() - joinDate.getFullYear()) * 12 +
        (now.getMonth() - joinDate.getMonth());
      totalMonthsStayed += months > 0 ? months : 0;
    });
    const avgStayMonths =
      totalActive > 0 ? (totalMonthsStayed / totalActive).toFixed(1) : 0;

    return {
      totalActive,
      missingInfoCount,
      topHometowns,
      avgAge,
      avgStayMonths,
    };
  }, [tenants]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Tổng quan cư dân"
        icon={Users}
        colorClass="text-blue-600"
        bgClass="bg-blue-50"
      >
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-800">
            {stats.totalActive}
          </span>
          <span className="text-sm text-gray-500 mb-1">người đang ở</span>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-600">
          <UserCheck className="w-4 h-4 text-green-500" />
          <span>
            Độ tuổi TB:{" "}
            <b>{stats.avgAge > 0 ? `${stats.avgAge} tuổi` : "N/A"}</b>
          </span>
        </div>
      </StatCard>

      <StatCard
        title="Top Quê quán"
        icon={MapPin}
        colorClass="text-purple-600"
        bgClass="bg-purple-50"
      >
        <div className="space-y-2 mt-1">
          {stats.topHometowns.length > 0 ? (
            stats.topHometowns.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-sm"
              >
                <span
                  className="text-gray-700 font-medium truncate max-w-[120px]"
                  title={item.name}
                >
                  {item.name}
                </span>
                <div className="flex items-center gap-1">
                  <div className="h-1.5 bg-purple-200 rounded-full w-12 overflow-hidden">
                    <div
                      className="h-full bg-purple-500"
                      style={{
                        width: `${(item.count / stats.totalActive) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 w-4 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <span className="text-sm text-gray-400 italic">
              Chưa có dữ liệu quê quán
            </span>
          )}
        </div>
      </StatCard>

      <StatCard
        title="Thời gian lưu trú TB"
        icon={Clock}
        colorClass="text-teal-600"
        bgClass="bg-teal-50"
      >
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-800">
            {stats.avgStayMonths}
          </span>
          <span className="text-sm text-gray-500 mb-1">tháng</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Trung bình một khách ở lại trong tòa nhà.
        </p>
      </StatCard>

      <StatCard
        title="Hồ sơ chưa hoàn thiện"
        icon={AlertTriangle}
        colorClass={
          stats.missingInfoCount > 0 ? "text-orange-600" : "text-green-600"
        }
        bgClass={stats.missingInfoCount > 0 ? "bg-orange-50" : "bg-green-50"}
      >
        <div className="flex items-end gap-2">
          <span
            className={`text-2xl font-bold ${
              stats.missingInfoCount > 0 ? "text-orange-600" : "text-green-600"
            }`}
          >
            {stats.missingInfoCount}
          </span>
          <span className="text-sm text-gray-500 mb-1">người</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {stats.missingInfoCount > 0
            ? "Thiếu CCCD hoặc SĐT. Cần cập nhật để đăng ký tạm trú."
            : "Tất cả hồ sơ đã đầy đủ thông tin."}
        </p>
      </StatCard>
    </div>
  );
};

export default TenantStats;
