import React, { useMemo } from "react";
import {
  Hourglass,
  ShieldCheck,
  BadgeDollarSign,
  FileSignature,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { Contract } from "../../../features/contract/Contract";
import StatCard from "../../../components/common/StatCard";

interface ContractStatsProps {
  contracts: Contract[];
}

const ContractStats: React.FC<ContractStatsProps> = ({ contracts }) => {
  const stats = useMemo(() => {
    const activeContracts = contracts.filter((c) => c.status === "active");
    const totalActive = activeContracts.length;

    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    const expiringSoonCount = activeContracts.filter((c) => {
      const endDate = new Date(c.endDate);
      return endDate >= today && endDate <= next30Days;
    }).length;

    const totalDepositHeld = contracts
      .filter((c) => c.status === "active" || c.status === "reserved")
      .reduce((sum, c) => sum + c.deposit, 0);

    const totalRevenue = activeContracts.reduce(
      (sum, c) => sum + c.rentalPrice,
      0
    );
    const avgContractValue =
      totalActive > 0 ? Math.round(totalRevenue / totalActive) : 0;

    const fixedContracts = activeContracts.filter(
      (c) => c.contractType === "fixed"
    ).length;
    const autoContracts = activeContracts.filter(
      (c) => c.contractType === "auto"
    ).length;

    return {
      totalActive,
      expiringSoonCount,
      totalDepositHeld,
      avgContractValue,
      fixedContracts,
      autoContracts,
    };
  }, [contracts]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* CARD 1: CẢNH BÁO HẾT HẠN (QUAN TRỌNG NHẤT) */}
      <StatCard
        title="Sắp hết hạn (30 ngày)"
        icon={stats.expiringSoonCount > 0 ? AlertTriangle : Hourglass}
        colorClass={
          stats.expiringSoonCount > 0 ? "text-orange-600" : "text-blue-600"
        }
        bgClass={stats.expiringSoonCount > 0 ? "bg-orange-100" : "bg-blue-50"}
        isWarning={stats.expiringSoonCount > 0}
      >
        <div className="flex items-end gap-2">
          <span
            className={`text-2xl font-bold ${
              stats.expiringSoonCount > 0 ? "text-orange-600" : "text-gray-800"
            }`}
          >
            {stats.expiringSoonCount}
          </span>
          <span className="text-sm text-gray-500 mb-1">hợp đồng</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {stats.expiringSoonCount > 0
            ? "Cần liên hệ khách để gia hạn hoặc tìm khách mới."
            : "Chưa có hợp đồng nào sắp đáo hạn."}
        </p>
      </StatCard>

      {/* CARD 2: TIỀN CỌC (LIABILITY) */}
      <StatCard
        title="Quỹ tiền cọc đang giữ"
        icon={ShieldCheck}
        colorClass="text-emerald-600"
        bgClass="bg-emerald-50"
      >
        <div className="flex flex-col">
          <span className="text-xl font-bold text-gray-800">
            {formatCurrency(stats.totalDepositHeld)}
          </span>
          <p className="text-xs text-gray-500 mt-2">
            Tổng số tiền phải hoàn trả khi thanh lý hợp đồng (nếu không vi
            phạm).
          </p>
        </div>
      </StatCard>

      {/* CARD 3: GIÁ TRỊ TRUNG BÌNH */}
      <StatCard
        title="Giá trị HĐ trung bình"
        icon={BadgeDollarSign}
        colorClass="text-green-600"
        bgClass="bg-green-50"
      >
        <div className="flex items-end gap-2">
          <span className="text-xl font-bold text-gray-800">
            {formatCurrency(stats.avgContractValue)}
          </span>
          <span className="text-xs text-gray-500 mb-1">/tháng</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Dựa trên {stats.totalActive} hợp đồng đang hiệu lực.
        </p>
      </StatCard>

      {/* CARD 4: CẤU TRÚC HỢP ĐỒNG */}
      <StatCard
        title="Loại hình hợp đồng"
        icon={FileSignature}
        colorClass="text-purple-600"
        bgClass="bg-purple-50"
      >
        <div className="space-y-2 mt-1">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Có thời hạn (Fixed)</span>
            <span className="font-bold text-gray-800">
              {stats.fixedContracts}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Tự động (Auto)</span>
            <span className="font-bold text-purple-600">
              {stats.autoContracts}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
            <div
              className="bg-purple-500 h-1.5 rounded-full"
              style={{
                width: `${
                  stats.totalActive > 0
                    ? (stats.fixedContracts / stats.totalActive) * 100
                    : 0
                }%`,
              }}
            ></div>
          </div>
        </div>
      </StatCard>
    </div>
  );
};

export default ContractStats;
