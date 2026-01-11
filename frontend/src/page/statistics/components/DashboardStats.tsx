import React from "react";
import { Wallet, TrendingUp, Users, AlertTriangle } from "lucide-react";
import { formatCurrency } from "../../../utils/format";

interface DashboardStatsProps {
  revenue: number;
  debt: number;
  occupancyRate: number;
  expiringContracts: number;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({
  revenue,
  debt,
  occupancyRate,
  expiringContracts,
}) => {
  const StatCard = ({ title, value, sub, icon: Icon, color, bg }: any) => (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between h-full hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h4 className="text-2xl font-bold text-gray-800">{value}</h4>
        </div>
        <div className={`p-3 rounded-lg ${bg}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-50 text-xs font-medium">
        {sub}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <StatCard
        title="Thực thu tháng này"
        value={formatCurrency(revenue)}
        sub={<span className="text-emerald-600">Tiền đã về túi</span>}
        icon={Wallet}
        color="text-emerald-600"
        bg="bg-emerald-50"
      />
      <StatCard
        title="Công nợ cần thu"
        value={formatCurrency(debt)}
        sub={<span className="text-rose-600">Cần đốc thúc thanh toán</span>}
        icon={AlertTriangle}
        color="text-rose-600"
        bg="bg-rose-50"
      />
      <StatCard
        title="Hiệu suất lấp đầy"
        value={`${occupancyRate}%`}
        sub={<span className="text-blue-600">Dựa trên số phòng active</span>}
        icon={TrendingUp}
        color="text-blue-600"
        bg="bg-blue-50"
      />
      <StatCard
        title="Rủi ro trống phòng"
        value={expiringContracts}
        sub={
          <span className="text-orange-600">Hợp đồng hết hạn (30 ngày)</span>
        }
        icon={Users}
        color="text-orange-600"
        bg="bg-orange-50"
      />
    </div>
  );
};

export default React.memo(DashboardStats);
