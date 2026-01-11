import React, { useState } from "react";
import { Clock, ChevronRight, CheckCircle2, BellRing, ChevronUp, ChevronDown } from "lucide-react";
import { formatCurrency } from "../../../utils/format";
import type { Bill } from "../../../features/bill/Bill";
import type { Contract } from "../../../features/contract/Contract";
import type { Tenant } from "../../../features/tenant/Tenant";

interface ActionCenterProps {
  overdueBills: Bill[];
  expiringContracts: Contract[];
  missingInfoTenants: Tenant[];
}

const ActionCenter: React.FC<ActionCenterProps> = ({
  overdueBills,
  expiringContracts,
  missingInfoTenants,
}) => {
  const [isTenantsExpanded, setIsTenantsExpanded] = useState(false);

  const getDaysLeft = (dateStr: string) => {
    const end = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(end.getTime() - today.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const displayedTenants = isTenantsExpanded
    ? missingInfoTenants
    : missingInfoTenants.slice(0, 4);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-full flex flex-col overflow-hidden relative">
      <div className="p-4 border-b border-gray-100 bg-white z-10 flex justify-between items-center sticky top-0">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-100 p-2 rounded-lg">
            <BellRing className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-base">
              Hành động ngay
            </h3>
            <p className="text-xs text-gray-500">
              {overdueBills.length +
                expiringContracts.length +
                missingInfoTenants.length}{" "}
              việc cần xử lý
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar scroll-smooth">
        <div className="animate-in slide-in-from-bottom-2 duration-500">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Nợ quá hạn
            </h4>
            <span className="text-xs font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
              {overdueBills.length}
            </span>
          </div>

          <div className="space-y-3">
            {overdueBills.length === 0 ? (
              <EmptyState message="Không có công nợ xấu" />
            ) : (
              overdueBills.map((b) => (
                <div
                  key={b.id}
                  className="group flex justify-between items-center p-3 bg-white border border-red-100 rounded-xl shadow-sm hover:shadow-md hover:border-red-200 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-l-xl"></div>
                  <div className="flex flex-col ml-2">
                    <span className="font-bold text-gray-700 text-sm">
                      P.{b.roomName}
                    </span>
                    <span className="text-xs text-gray-400">
                      Tháng {b.month}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-red-600 text-sm">
                      {formatCurrency(b.totalAmount)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-red-500 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="animate-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-400"></span>
              Hợp đồng sắp hết
            </h4>
            <span className="text-xs font-semibold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
              {expiringContracts.length}
            </span>
          </div>

          <div className="space-y-3">
            {expiringContracts.length === 0 ? (
              <EmptyState message="Các hợp đồng đều ổn định" />
            ) : (
              expiringContracts.map((c) => (
                <div
                  key={c.id}
                  className="group flex justify-between items-center p-3 bg-white border border-orange-100 rounded-xl shadow-sm hover:shadow-md hover:border-orange-200 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-50 p-2 rounded-lg text-orange-500">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-700 text-sm">
                        {c.tenantName}
                      </span>
                      <span className="text-xs text-gray-500">
                        P.{c.roomName}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                      Còn {getDaysLeft(c.endDate)} ngày
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="animate-in slide-in-from-bottom-6 duration-1000 pb-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Bổ sung hồ sơ
            </h4>
            <span className="text-xs font-semibold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
              {missingInfoTenants.length}
            </span>
          </div>

          <div className="space-y-3">
            {missingInfoTenants.length === 0 ? (
              <EmptyState message="Hồ sơ cư dân đầy đủ" />
            ) : (
              <>
                {displayedTenants.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-transparent hover:border-blue-200 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {t.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {t.roomName || "---"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {!t.citizenId && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-600 rounded">
                          Thiếu CCCD
                        </span>
                      )}
                      {!t.phone && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded">
                          Thiếu SĐT
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                
                {missingInfoTenants.length > 4 && (
                  <button
                    onClick={() => setIsTenantsExpanded(!isTenantsExpanded)}
                    className="w-full py-2 text-xs font-medium text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-gray-300 flex items-center justify-center gap-1"
                  >
                    {isTenantsExpanded ? (
                      <>
                        <ChevronUp className="w-3 h-3" /> Thu gọn
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3 h-3" /> Xem thêm {missingInfoTenants.length - 4} người khác...
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center py-4 border border-dashed border-green-200 rounded-xl bg-green-50/50">
    <CheckCircle2 className="w-8 h-8 text-green-400 mb-1" />
    <span className="text-xs font-medium text-green-600">{message}</span>
  </div>
);

export default React.memo(ActionCenter);