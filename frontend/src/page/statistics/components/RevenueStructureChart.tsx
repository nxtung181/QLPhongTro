import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { formatCurrency } from "../../../utils/format";

const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444"];

type IncomeStructure = {
  expectIncome: number;
  otherIncome: number;
  service: number;
};

const RevenueStructureChart: React.FC<{
  data?: IncomeStructure;
  loading?: boolean;
}> = ({ data, loading }) => {
  console.log(data)
  const chartData = useMemo(() => {
    if (!data) return [];

    const result = [
      { name: "Tiền phòng", value: data.expectIncome - data.service},
      { name: "Tiền thu khác", value: data.otherIncome },
      { name: "Dịch vụ", value: data.service },
    ].filter((i) => i.value > 0);

    return result.length > 0
      ? result
      : [{ name: "Chưa có số liệu", value: 1, color: "#e5e7eb" }];
  }, [data]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        Đang tải dữ liệu...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        Chưa có dữ liệu
      </div>
    );
  }

  return (
    <div className="w-full h-full p-4">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={95}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                strokeWidth={0}
              />
            ))}
          </Pie>

          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            wrapperStyle={{ fontSize: "12px" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(RevenueStructureChart);
