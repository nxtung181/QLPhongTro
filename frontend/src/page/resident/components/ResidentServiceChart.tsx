import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
  Legend,
} from "recharts";
import { formatCurrency } from "../../../utils/format";
import type { MonthlyReading } from "../../../features/resident/Resident";

interface Props {
  data: MonthlyReading[];
}

const ResidentServiceChart: React.FC<Props> = ({ data }) => {
  const chartData = useMemo(() => {
    const sortedData = [...data].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return sortedData.map((item) => {
      const totalAmount = item.services.reduce((sum, service) => {
        const price = service.totalPrice || service.amount || 0;
        return sum + Number(price);
      }, 0);

      const electricService = item.services.find(
        (s) =>
          s.serviceName?.toLowerCase().includes("điện") ||
          s.serviceName?.toLowerCase().includes("electric")
      );
      const waterService = item.services.find(
        (s) =>
          s.serviceName?.toLowerCase().includes("nước") ||
          s.serviceName?.toLowerCase().includes("water")
      );

      return {
        name: `T${item.month}/${item.year}`,
        fullDate: `Tháng ${item.month}, ${item.year}`,
        amount: totalAmount,

        electricUsage: electricService ? electricService.usage : 0,
        electricCost: electricService
          ? electricService.totalPrice || electricService.amount
          : 0,

        waterUsage: waterService ? waterService.usage : 0,
        waterCost: waterService
          ? waterService.totalPrice || waterService.amount
          : 0,
      };
    });
  }, [data]);

  if (!chartData || chartData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6 flex justify-center items-center h-[300px] text-gray-400">
        Chưa có dữ liệu biểu đồ
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
      <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
        Biểu đồ chi phí điện nước
      </h3>

      <div className="w-full h-[350px]">  
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              tickFormatter={(val) =>
                val >= 1000000
                  ? `${(val / 1000000).toFixed(1)}M`
                  : `${val / 1000}k`
              }
            />
            <Tooltip
              cursor={{ fill: "#f9fafb" }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const dataItem = payload[0].payload;
                  return (
                    <div className="bg-white p-3 rounded-lg shadow-xl border border-gray-100 text-sm z-50">
                      <p className="font-bold text-gray-800 mb-2 border-b pb-1">
                        {dataItem.fullDate}
                      </p>

                      <div className="space-y-2">
                        <div className="flex justify-between gap-8 items-center">
                          <span className="text-gray-500 font-medium">
                            Tổng chi phí:
                          </span>
                          <span className="text-green-600 font-bold text-base">
                            {formatCurrency(dataItem.amount)}
                          </span>
                        </div>

                        {dataItem.electricUsage > 0 && (
                          <div className="flex justify-between gap-8 items-center text-xs">
                            <span className="text-yellow-600 flex items-center gap-1">
                              ⚡ Điện ({dataItem.electricUsage} số):
                            </span>
                            <span className="font-semibold text-gray-700">
                              {formatCurrency(dataItem.electricCost)}
                            </span>
                          </div>
                        )}

                        {dataItem.waterUsage > 0 && (
                          <div className="flex justify-between gap-8 items-center text-xs">
                            <span className="text-blue-500 flex items-center gap-1">
                              💧 Nước ({dataItem.waterUsage} khối):
                            </span>
                            <span className="font-semibold text-gray-700">
                              {formatCurrency(dataItem.waterCost)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend verticalAlign="top" height={36} />

            <Bar
              dataKey="amount"
              name="Tổng chi phí"
              radius={[6, 6, 0, 0]}
              barSize={40}
              animationDuration={1500}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === chartData.length - 1 ? "#10b981" : "#6366f1"}
                />
              ))}

              <LabelList
                dataKey="amount"
                position="top"
                formatter={(val: number) => {
                  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
                  return `${(val / 1000).toFixed(0)}k`;
                }}
                style={{ fill: "#6b7280", fontSize: 11, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ResidentServiceChart;
