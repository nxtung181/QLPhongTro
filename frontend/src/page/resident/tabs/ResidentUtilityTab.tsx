import React, { useEffect, useState } from "react";
import {
  Calendar,
  Zap,
  Droplet,
  ArrowRight,
  Filter,
  Search,
  Activity,
  TrendingUp,
} from "lucide-react";
import type { MonthlyReading } from "../../../features/resident/Resident";
import { apiGetUtilityReadingsTimeRange } from "../../../features/resident/residentApi";
import { formatCurrency } from "../../../utils/format";
import ResidentServiceChart from "../components/ResidentServiceChart";

interface Props {
  contractId: number;
}

const ResidentUtilityTab: React.FC<Props> = ({ contractId }) => {
  const [data, setData] = useState<MonthlyReading[]>([]);
  const [loading, setLoading] = useState(false);

  const today = new Date();

  const [toRange, setToRange] = useState({
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  });

  const pastDate = new Date();
  pastDate.setMonth(pastDate.getMonth() - 5);
  const [fromRange, setFromRange] = useState({
    month: pastDate.getMonth() + 1,
    year: pastDate.getFullYear(),
  });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 4 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const fetchData = async () => {
    if (!contractId) return;
    setLoading(true);
    try {
      const res = await apiGetUtilityReadingsTimeRange(
        contractId,
        fromRange.month,
        fromRange.year,
        toRange.month,
        toRange.year
      );

      const sorted = res.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
      setData(sorted);
    } catch (error) {
      console.error("Lỗi lấy chỉ số điện nước:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [contractId, fromRange, toRange]);

  const getServiceIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("điện") || n.includes("electric"))
      return <Zap className="w-5 h-5 text-yellow-500" />;
    if (n.includes("nước") || n.includes("water"))
      return <Droplet className="w-5 h-5 text-blue-500" />;
    return <Activity className="w-5 h-5 text-gray-500" />;
  };

  const MonthYearPicker = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: { month: number; year: number };
    onChange: (newVal: { month: number; year: number }) => void;
  }) => (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase font-bold text-gray-400 ml-1">
        {label}
      </span>
      <div className="flex bg-white border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500 shadow-sm">
        {/* Chọn Tháng */}
        <select
          value={value.month}
          onChange={(e) =>
            onChange({ ...value, month: Number(e.target.value) })
          }
          className="bg-transparent py-2 pl-2 pr-1 text-sm font-medium text-gray-700 outline-none cursor-pointer hover:bg-gray-50 border-r border-gray-200 min-w-[80px]"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              Tháng {m}
            </option>
          ))}
        </select>

        {/* Chọn Năm */}
        <select
          value={value.year}
          onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
          className="bg-transparent py-2 pl-2 pr-2 text-sm font-medium text-gray-700 outline-none cursor-pointer hover:bg-gray-50 min-w-[70px]"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* 1. Filter Bar (Giao diện mới) */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-gray-700 font-semibold w-full lg:w-auto">
          <div className="bg-green-100 p-2 rounded-lg">
            <Filter className="w-5 h-5 text-green-600" />
          </div>
          <span>Lịch sử chỉ số</span>
        </div>

        {/* Khu vực chọn ngày */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <MonthYearPicker
            label="Từ tháng"
            value={fromRange}
            onChange={setFromRange}
          />

          <div className="hidden sm:block mt-4">
            <ArrowRight className="w-4 h-4 text-gray-300" />
          </div>

          <MonthYearPicker
            label="Đến tháng"
            value={toRange}
            onChange={setToRange}
          />
        </div>
      </div>

      {!loading && data.length > 0 && (
        <div className="animate-in fade-in zoom-in-95 duration-500 delay-100">
          <ResidentServiceChart data={data} />
        </div>
      )}

      {/* 2. Content List */}
      {loading ? (
        <div className="py-12 text-center">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-500 text-sm">Đang tải dữ liệu...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-dashed border-gray-300 text-center">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">
            Không tìm thấy số liệu trong khoảng thời gian này.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {data.map((item) => (
            <div
              key={`${item.year}-${item.month}`}
              className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Header Card */}
              <div className="bg-gradient-to-r from-gray-50 to-white px-5 py-3 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="bg-white p-1.5 rounded-md border border-gray-200 shadow-sm">
                    <Calendar className="w-5 h-5 text-green-600" />
                  </div>
                  <span className="font-bold text-gray-800 text-lg">
                    Tháng {item.month} / {item.year}
                  </span>
                </div>
                <div className="text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-lg border border-green-200 hidden sm:block">
                  Đã chốt sổ
                </div>
              </div>

              {/* List Services */}
              <div className="divide-y divide-gray-100">
                {item.services.map((service) => (
                  <div
                    key={service.id}
                    className="p-5 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Left: Icon & Name & Index */}
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-gray-100 rounded-xl">
                        {getServiceIcon(service.serviceName)}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 mb-1">
                          {service.serviceName}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded-md border border-gray-200 w-fit">
                          <span className="font-mono text-gray-600">
                            {service.oldIndex}
                          </span>
                          <ArrowRight className="w-3 h-3 text-gray-400" />
                          <span className="font-mono font-bold text-gray-900">
                            {service.newIndex}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          Ghi nhận:{" "}
                          {new Date(service.recordedAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Right: Usage & Price */}
                    <div className="flex items-center justify-between md:justify-end gap-4 md:gap-8 md:w-1/2 mt-2 md:mt-0 pl-14 md:pl-0">
                      <div className="text-left md:text-right">
                        <p className="text-xs text-gray-500 mb-1 uppercase font-semibold">
                          Tiêu thụ
                        </p>
                        <p className="font-bold text-gray-800 flex items-center md:justify-end gap-1">
                          <TrendingUp className="w-3 h-3 text-blue-500" />
                          {service.usage}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-500 mb-1 uppercase font-semibold">
                          Đơn giá
                        </p>
                        <p className="text-sm font-medium text-gray-600">
                          {formatCurrency(service.pricePerUnit)}
                        </p>
                      </div>

                      <div className="text-right min-w-[100px]">
                        <p className="text-xs text-gray-500 mb-1 uppercase font-semibold">
                          Thành tiền
                        </p>
                        <p className="text-lg font-bold text-green-600">
                          {formatCurrency(service.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Total */}
              <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 flex justify-end items-center gap-3">
                <span className="text-sm text-gray-600 font-medium">
                  Tổng tiền dịch vụ:
                </span>
                <span className="text-xl font-bold text-gray-800">
                  {formatCurrency(
                    item.services.reduce((acc, s) => acc + s.totalPrice, 0)
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResidentUtilityTab;
