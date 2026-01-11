import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  type TooltipProps,
} from "recharts";
import { formatCurrency } from "../../../utils/format";

interface ChartData {
  month: string;
  income: number;
  expense: number;
}

const CustomTooltip: React.FC<TooltipProps<number, string>> = ({
  active,
  payload,
  label,
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg min-w-[150px]">
        <p className="font-bold text-slate-700 mb-2 border-b pb-1">{label}</p>
        <div className="flex flex-col gap-1">
          {payload.map((entry, index) => (
            <div
              key={index}
              className="flex items-center justify-between text-sm"
            >
              <span style={{ color: entry.color }} className="font-medium">
                {entry.name}:
              </span>
              <span className="font-semibold text-slate-600">
                {entry.value ? formatCurrency(entry.value) : "0đ"}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const FinanceChart: React.FC<{ data: ChartData[] }> = ({ data }) => {
  return (
    <div className="w-full h-full min-h-[350px] p-4 bg-white rounded-xl">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          barGap={8}
        >
          <defs>
            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.9} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.6} />
            </linearGradient>
            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.9} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.6} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 13, fontWeight: 500 }}
            dy={10}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickFormatter={(val) => {
              if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
              if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
              return val;
            }}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "transparent" }}
          />

          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

          <Bar
            dataKey="income"
            name="Tổng thu"
            fill="url(#colorIncome)"
            radius={[6, 6, 0, 0]}
            maxBarSize={50}
          />

          <Bar
            dataKey="expense"
            name="Tổng chi"
            fill="url(#colorExpense)"
            radius={[6, 6, 0, 0]}
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(FinanceChart);
