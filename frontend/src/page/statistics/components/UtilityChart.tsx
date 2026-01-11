import React, { useMemo } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import { Zap, Droplets, Loader2, AlertCircle } from "lucide-react";

type UtilityService = {
  name: string;
  unit: string;
  total: number;
};

type UtilityStat = {
  month: string;
  services: UtilityService[];
};

interface UtilityChartProps {
  data?: UtilityStat[];
  loading?: boolean;
}

const CustomTooltip: React.FC<TooltipProps<number, string>> = ({
  active,
  payload,
  label,
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg min-w-[160px]">
        <p className="font-bold text-slate-700 mb-2 border-b pb-1">{label}</p>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-indigo-600 font-medium">
              <Zap className="w-4 h-4" />
              <span>Điện:</span>
            </div>
            <span className="font-bold text-slate-600">
              {payload
                .find((p) => p.dataKey === "electric")
                ?.value?.toLocaleString()}{" "}
              kWh
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-teal-600 font-medium">
              <Droplets className="w-4 h-4" />
              <span>Nước:</span>
            </div>
            <span className="font-bold text-slate-600">
              {payload
                .find((p) => p.dataKey === "water")
                ?.value?.toLocaleString()}{" "}
              m³
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const UtilityChart: React.FC<UtilityChartProps> = ({ data, loading }) => {
  const chartData = useMemo(() => {
    if (!data) return [];

    return data.map((item) => {
      const electric = item.services.find((s) => s.unit === "kWh")?.total ?? 0;
      const water =
        item.services.find((s) => ["Khối", "m3", "m³"].includes(s.unit))
          ?.total ?? 0;

      return {
        month: item.month,
        electric,
        water,
      };
    });
  }, [data]);

  if (loading) {
    return (
      <div className="h-full min-h-[300px] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
        <span className="text-sm font-medium">Đang tải dữ liệu...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-full min-h-[300px] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center text-gray-400">
        <div className="bg-gray-50 p-4 rounded-full mb-3">
          <AlertCircle className="w-6 h-6 text-gray-300" />
        </div>
        <span className="text-sm font-medium">Chưa có dữ liệu tiêu thụ</span>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
      <div className="mb-4 pl-2">
      </div>

      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorElectric" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.4} />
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
              tick={{ fill: "#64748b", fontSize: 12 }}
              dy={10}
            />

            <YAxis
              yAxisId="left"
              orientation="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#6366f1", fontSize: 12, fontWeight: 500 }}
              label={{
                value: "kWh",
                angle: -90,
                position: "insideLeft",
                fill: "#6366f1",
                fontSize: 10,
              }}
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#0d9488", fontSize: 12, fontWeight: 500 }}
              label={{
                value: "Khối",
                angle: 90,
                position: "insideRight",
                fill: "#0d9488",
                fontSize: 10,
              }}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "transparent" }}
            />

            <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

            <Bar
              yAxisId="left"
              dataKey="electric"
              name="Điện (kWh)"
              barSize={20}
              fill="url(#colorElectric)"
              radius={[4, 4, 0, 0]}
            />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="water"
              name="Nước (Khối)"
              stroke="#0d9488"
              strokeWidth={3}
              dot={{ r: 4, fill: "#fff", stroke: "#0d9488", strokeWidth: 2 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default React.memo(UtilityChart);
