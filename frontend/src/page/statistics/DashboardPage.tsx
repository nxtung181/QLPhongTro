import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart2,
  RefreshCcw,
  TrendingUp,
  PieChart as PieChartIcon,
  Activity,
  ListTodo,
  Filter,
  Users,
  AlertTriangle,
  Wallet,
  Home,
  Map,
  ArrowRight,
  Calendar,
  DollarSign,
  TrendingDown,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { fetchRooms } from "../../features/room/roomSlice";
import { fetchTenants } from "../../features/tenant/tenantSlice";
import { formatCurrency } from "../../utils/format";

import {
  apiFetchIncomeStructure,
  apiFetchUtilityReadingStatistic,
  apiFetchFinanceChart,
} from "../../features/statistic/statisticApi";
import PageLayout from "../../components/layout/PageLayout";
import FinanceChart from "./components/FinanceChart";
import RevenueStructureChart from "./components/RevenueStructureChart";
import UtilityChart from "./components/UtilityChart";
import ActionCenter from "./components/ActionCenter";
import RoomStatusMap from "./components/RoomStatusMap";

const StatisticPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [fromMonth, setFromMonth] = useState(
    currentMonth >= 6 ? currentMonth - 5 : 12 - (5 - currentMonth)
  );
  const [fromYear, setFromYear] = useState(
    currentMonth >= 6 ? currentYear : currentYear - 1
  );
  const [toMonth, setToMonth] = useState(currentMonth);
  const [toYear, setToYear] = useState(currentYear);

  const [incomeData, setIncomeData] = useState<any>(null);
  const [utilityData, setUtilityData] = useState<any[]>([]);

  const [financeSummary, setFinanceSummary] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  const { user } = useAppSelector((state) => state.user);
  const { apartments, selectedApartmentId } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms } = useAppSelector((state) => state.room);
  const { bills } = useAppSelector((state) => state.bill);
  const { contracts } = useAppSelector((state) => state.contract);
  const { tenants } = useAppSelector((state) => state.tenant);

  const currentApartment = apartments.find((a) => a.id === selectedApartmentId);

  const handleRefresh = async () => {
    if (!selectedApartmentId) return;
    setIsRefreshing(true);

    const rangeParams = { fromMonth, fromYear, toMonth, toYear };
    const overviewMonth = toMonth;
    const overviewYear = toYear;

    try {
      const [, , incomeStructureRes, utilityRes, financeChartRes] =
        await Promise.all([
          dispatch(fetchRooms(selectedApartmentId)),
          dispatch(fetchTenants(selectedApartmentId)),
          apiFetchIncomeStructure(selectedApartmentId, rangeParams),
          apiFetchUtilityReadingStatistic(selectedApartmentId, rangeParams),
          apiFetchFinanceChart(selectedApartmentId, rangeParams),
        ]);

      setIncomeData(incomeStructureRes);
      setUtilityData(utilityRes);

      console.log(financeChartRes);
      if (financeChartRes) {
        setFinanceSummary(financeChartRes.summary);
        setChartData(financeChartRes.chartData);
      }
    } catch (error) {
      console.error("Lỗi fetch data thống kê:", error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 300);
    }
  };

  useEffect(() => {
    handleRefresh();
  }, [selectedApartmentId]);

  const snapshotStats = useMemo(() => {
    const currentDebt = rooms.reduce((sum, room) => sum + (room.debt || 0), 0);
    const occupiedCount = rooms.filter((r) => r.status === "occupied").length;
    const occupancyRate =
      rooms.length > 0 ? Math.round((occupiedCount / rooms.length) * 100) : 0;
    const vacantRooms = rooms.length - occupiedCount;
    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);
    const expiringContractsCount = contracts.filter((c) => {
      if (c.status !== "active") return false;
      const end = new Date(c.endDate);
      return end >= today && end <= next30Days;
    }).length;

    return {
      currentDebt: currentDebt > 0 ? currentDebt : 0,
      occupancyRate,
      expiringContracts: expiringContractsCount,
      vacantRooms,
      occupiedCount,
      totalRooms: rooms.length,
    };
  }, [rooms, contracts]);

  const actionData = useMemo(() => {
    const overdueBills = bills.filter((b) => b.status === "overdue");
    const expiringContracts = contracts.filter((c) => {
      if (c.status !== "active") return false;
      const end = new Date(c.endDate);
      const today = new Date();
      const next30Days = new Date();
      next30Days.setDate(today.getDate() + 30);
      return end >= today && end <= next30Days;
    });
    const missingInfoTenants = tenants.filter(
      (t) => t.status === "active" && (!t.citizenId || !t.phone)
    );
    return { overdueBills, expiringContracts, missingInfoTenants };
  }, [bills, contracts, tenants]);

  const mappedChartData = useMemo(() => {
    if (!Array.isArray(chartData)) return [];

    return chartData.map((item) => ({
      month: item.month,
      income: item.income,
      expense: item.expense,
    }));
  }, [chartData]);

  return (
    <PageLayout
      user={user}
      selectedApartment={currentApartment}
      apartments={apartments}
      title="Trung tâm Báo cáo"
      pageIcon={BarChart2}
      loadingStatus="succeeded"
    >
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-green-600" />
          <h2 className="text-lg font-bold text-gray-800">
            Tình trạng hiện tại{" "}
            {currentApartment?.name ? `- ${currentApartment.name}` : ""}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-red-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">
                Công nợ cần thu
              </p>
              <h3 className="text-2xl font-bold text-red-600">
                {formatCurrency(snapshotStats.currentDebt)}
              </h3>
              <p className="text-xs text-red-400 mt-1">
                Tính đến tháng {toMonth}/{toYear}
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg text-red-500">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">
                Hiệu suất lấp đầy
              </p>
              <h3 className="text-2xl font-bold text-blue-600">
                {snapshotStats.occupancyRate}%
              </h3>
              <p className="text-xs text-blue-400 mt-1">
                {snapshotStats.occupiedCount} / {snapshotStats.totalRooms} phòng
                đã thuê
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-blue-500">
              <Home className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-orange-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">
                Rủi ro trống phòng
              </p>
              <h3 className="text-2xl font-bold text-orange-600">
                {snapshotStats.expiringContracts}
              </h3>
              <p className="text-xs text-orange-400 mt-1">
                Hợp đồng hết hạn (30 ngày)
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg text-orange-500">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">
                Phòng đang trống
              </p>
              <h3 className="text-2xl font-bold text-gray-700">
                {snapshotStats.vacantRooms}
              </h3>
              <p className="text-xs text-gray-400 mt-1">Sẵn sàng cho thuê</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-lg text-gray-500">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Map className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-700">
                Sơ đồ trạng thái phòng
              </h3>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
              Tổng: {rooms.length} phòng
            </span>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <RoomStatusMap rooms={rooms} />
            </div>
          </div>
        </div>
        <div className="xl:col-span-1 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <ListTodo className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-gray-700">Việc cần xử lý ngay</h3>
          </div>
          <div className="bg-orange-50 border border-orange-100 rounded-xl shadow-sm h-[600px] flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <ActionCenter
                overdueBills={actionData.overdueBills}
                expiringContracts={actionData.expiringContracts}
                missingInfoTenants={actionData.missingInfoTenants}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 sticky top-2 z-20">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-2 text-gray-700">
            <Filter className="w-5 h-5 text-indigo-600" />
            <span className="font-bold">Dữ liệu thống kê theo tháng:</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-gray-50 border rounded-lg px-3 py-2">
              <Calendar className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-sm text-gray-500 mr-2">Từ:</span>
              <select
                value={fromMonth}
                onChange={(e) => setFromMonth(Number(e.target.value))}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
              <span className="mx-2 text-gray-400">/</span>
              <select
                value={fromYear}
                onChange={(e) => setFromYear(Number(e.target.value))}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer"
              >
                {[2023, 2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400" />
            <div className="flex items-center bg-gray-50 border rounded-lg px-3 py-2">
              <Calendar className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-sm text-gray-500 mr-2">Đến:</span>
              <select
                value={toMonth}
                onChange={(e) => setToMonth(Number(e.target.value))}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
              <span className="mx-2 text-gray-400">/</span>
              <select
                value={toYear}
                onChange={(e) => setToYear(Number(e.target.value))}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer"
              >
                {[2023, 2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition shadow-sm ml-2 disabled:opacity-70 font-medium"
            >
              {isRefreshing ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : (
                <BarChart2 className="w-4 h-4" />
              )}{" "}
              Làm mới
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 mb-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 flex flex-col h-[500px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-gray-700">
                  Biến động Tài chính (Thực tế)
                </h3>
              </div>

              {financeSummary && (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-200">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-medium">
                      Thu: {formatCurrency(financeSummary.totalIncome)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full border border-red-200">
                    <TrendingDown className="w-4 h-4" />
                    <span className="font-medium">
                      Chi: {formatCurrency(financeSummary.totalExpense)}
                    </span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                      financeSummary.profit >= 0
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                        : "bg-orange-50 text-orange-700 border-orange-200"
                    }`}
                  >
                    <span className="font-bold">
                      Lãi: {formatCurrency(financeSummary.profit)}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-2">
              <FinanceChart data={mappedChartData} />
            </div>
          </div>
          <div className="xl:col-span-1 flex flex-col h-[500px]">
            <div className="flex items-center gap-2 mb-3">
              <PieChartIcon className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-gray-700">Cơ cấu nguồn thu</h3>
            </div>
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-2">
              <RevenueStructureChart data={incomeData} />
            </div>
          </div>
        </div>

        <div className="h-[420px]">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-gray-700">
              Biến động chỉ số Điện & Nước
            </h3>
          </div>
          <div className="h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-2">
            <UtilityChart data={utilityData} />
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default StatisticPage;
