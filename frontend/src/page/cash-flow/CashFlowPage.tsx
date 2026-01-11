import React, { useEffect, useState, useMemo } from "react";
import { useAppSelector } from "../../hooks/hooks";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  Trash2,
  Edit,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Search,
} from "lucide-react";
import { formatCurrency } from "../../utils/format";
import PageLayout from "../../components/layout/PageLayout";
import PageToolbar from "../../components/layout/PageToolBar";
import ActionMenu from "../../components/common/ActionMenu";

import {
  apiFetchCashFlows,
  apiCreateCashFlow,
  apiUpdateCashFlow,
  apiDeleteCashFlow,
  apiGetTotalIncome,
} from "../../features/cash-flow/cashFlowApi";
import {
  type CashFlow,
  type CashFlowRequest,
  getCategoryLabel,
} from "../../features/cash-flow/CashFlow";
import CashFlowModal from "./components/CashFlowModal";
import { useToast } from "../../hooks/useToast";
import { useConfirm } from "../../hooks/useConfirm";

const CashFlowPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.user);
  const toast = useToast();
  const confirm = useConfirm();
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const [data, setData] = useState<CashFlow[]>([]);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [searchTerm, setSearchTerm] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CashFlow | null>(null);
  const fetchData = async () => {
    if (!selectedApartmentId) return;
    setLoading(true);
    try {
      const [res, incomeRes] = await Promise.all([
        apiFetchCashFlows(selectedApartmentId, filterMonth, filterYear),
        apiGetTotalIncome(selectedApartmentId, filterMonth, filterYear),
      ]);
      setTotalIncome(incomeRes);
      const sorted = res.sort(
        (a, b) =>
          new Date(b.flowDate).getTime() - new Date(a.flowDate).getTime()
      );
      setData(sorted);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedApartmentId, filterMonth, filterYear]);

  const handleCreate = async (request: CashFlowRequest) => {
    try {
      await apiCreateCashFlow(request);
      toast.show("Tạo phiếu thu/chi thành công.", "success");
      fetchData();
      setIsModalOpen(false);
    } catch (error) {
      toast.show("Lỗi khi tạo phiếu", "error");
    }
  };

  const handleUpdate = async (request: CashFlowRequest) => {
    if (!editingItem) return;
    try {
      await apiUpdateCashFlow(editingItem.id, request);
      toast.show("Cập nhật thành công.", "success");
      fetchData();
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      toast.show("Lỗi khi cập nhật", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (await confirm.show("Bạn chắc chắn muốn xóa phiếu này?")) {
      try {
        await apiDeleteCashFlow(id);
        setData((prev) => prev.filter((i) => i.id !== id));
        toast.show("Đã xóa phiếu.", "success");
      } catch (error) {
        toast.show("Lỗi khi xóa", "error");
      }
    }
  };
  const incomeFromCashFlow = useMemo(() => {
    return data
      .filter((i) => i.type === "INCOME")
      .reduce((sum, i) => sum + i.amount, 0);
  }, [data]);

  const incomeFromBills = useMemo(() => {
    return Math.max(totalIncome - incomeFromCashFlow, 0);
  }, [totalIncome, incomeFromCashFlow]);

  const summary = useMemo(() => {
    const expense = data
      .filter((i) => i.type === "EXPENSE")
      .reduce((sum, i) => sum + i.amount, 0);

    return {
      totalIncome,
      incomeFromBills,
      incomeFromCashFlow,
      expense,
      net: totalIncome - expense,
    };
  }, [data, totalIncome, incomeFromBills, incomeFromCashFlow]);

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const lowerTerm = searchTerm.toLowerCase();
    return data.filter(
      (item) =>
        item.note?.toLowerCase().includes(lowerTerm) ||
        getCategoryLabel(item.category).toLowerCase().includes(lowerTerm)
    );
  }, [data, searchTerm]);

  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Sổ quỹ Thu Chi"
      pageIcon={Wallet}
      loadingStatus={loading ? "loading" : "succeeded"}
      onRetry={fetchData}
    >
      <PageToolbar>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 w-full">
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm hover:border-green-500 transition-colors">
              <Calendar className="w-4 h-4 text-gray-500 mr-2" />
              <select
                className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                value={filterMonth}
                onChange={(e) => setFilterMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
              <div className="w-px h-4 bg-gray-300 mx-2"></div>
              <select
                className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                value={filterYear}
                onChange={(e) => setFilterYear(Number(e.target.value))}
              >
                {[2024, 2025, 2026].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Tìm theo nội dung..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all shadow-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <button
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 active:scale-95 transition-all font-medium shadow-md w-full md:w-auto"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Lập phiếu mới</span>
            <span className="sm:hidden">Thêm mới</span>
          </button>
        </div>
      </PageToolbar>

      {/* 2. SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Card Thu */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="w-16 h-16 text-green-600" />
          </div>
          <div>
            {/* SỬA Ở ĐÂY: Đổi thẻ <p> thành <div> */}
            <div className="text-gray-500 text-sm font-medium mb-1 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              Tổng thu
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mt-2">
              {formatCurrency(summary.totalIncome)}
            </h3>
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>• Thu hóa đơn</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(summary.incomeFromBills)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>• Thu phiếu thu</span>
                <span className="font-medium text-blue-600">
                  {formatCurrency(summary.incomeFromCashFlow)}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs font-medium text-green-600 bg-green-50 w-fit px-2 py-1 rounded-full">
            <ArrowUpRight className="w-3 h-3 mr-1" /> Thu nhập tháng{" "}
            {filterMonth}
          </div>
        </div>

        {/* Card Chi */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingDown className="w-16 h-16 text-red-600" />
          </div>
          <div>
            {/* SỬA Ở ĐÂY: Đổi thẻ <p> thành <div> */}
            <div className="text-gray-500 text-sm font-medium mb-1 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              Tổng chi
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mt-2">
              {formatCurrency(summary.expense)}
            </h3>
          </div>
          <div className="mt-4 flex items-center text-xs font-medium text-red-600 bg-red-50 w-fit px-2 py-1 rounded-full">
            <ArrowDownRight className="w-3 h-3 mr-1" /> Chi tiêu tháng{" "}
            {filterMonth}
          </div>
        </div>

        {/* Card Thực lãi */}
        <div
          className={`p-6 rounded-2xl border shadow-sm flex flex-col justify-between relative overflow-hidden group ${
            summary.net >= 0
              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600"
              : "bg-white border-orange-200"
          }`}
        >
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-30 transition-opacity">
            <Wallet
              className={`w-16 h-16 ${
                summary.net >= 0 ? "text-white" : "text-orange-500"
              }`}
            />
          </div>
          <div>
            {/* SỬA Ở ĐÂY: Đổi thẻ <p> thành <div> */}
            <div
              className={`text-sm font-medium mb-1 flex items-center gap-2 ${
                summary.net >= 0 ? "text-blue-100" : "text-gray-500"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  summary.net >= 0 ? "bg-white" : "bg-orange-500"
                }`}
              ></div>
              Thực lãi (Net)
            </div>
            <h3
              className={`text-3xl font-bold mt-2 ${
                summary.net >= 0 ? "text-white" : "text-orange-600"
              }`}
            >
              {formatCurrency(summary.net)}
            </h3>
          </div>
          <div
            className={`mt-4 text-xs font-medium w-fit px-2 py-1 rounded-full ${
              summary.net >= 0
                ? "bg-white/20 text-white"
                : "bg-orange-50 text-orange-600"
            }`}
          >
            {summary.net >= 0 ? "Lợi nhuận dương" : "Đang thâm hụt"}
          </div>
        </div>
      </div>

      {/* 3. LIST TABLE */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 w-40">Ngày ghi nhận</th>
                <th className="px-6 py-4 w-32">Loại phiếu</th>
                <th className="px-6 py-4 w-48">Hạng mục</th>
                <th className="px-6 py-4">Diễn giải / Ghi chú</th>
                <th className="px-6 py-4 text-right w-40">Số tiền</th>
                <th className="px-6 py-4 text-right w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-400">
                    <div className="flex flex-col items-center justify-center">
                      <div className="bg-gray-100 p-4 rounded-full mb-3">
                        <Filter className="w-8 h-8 text-gray-300" />
                      </div>
                      <p>Chưa có dữ liệu thu chi phù hợp.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50/80 transition-colors group"
                  >
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {new Date(item.flowDate).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          item.type === "INCOME"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {item.type === "INCOME" ? (
                          <ArrowUpRight className="w-3 h-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3 mr-1" />
                        )}
                        {item.type === "INCOME" ? "THU" : "CHI"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-800">
                      {getCategoryLabel(item.category)}
                    </td>
                    <td
                      className="px-6 py-4 text-gray-500 max-w-xs truncate"
                      title={item.note}
                    >
                      {item.note || "--"}
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-bold text-base ${
                        item.type === "INCOME"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.type === "INCOME" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end">
                        <ActionMenu
                          actions={[
                            {
                              label: "Sửa phiếu",
                              icon: <Edit className="w-4 h-4" />,
                              onClick: () => {
                                setEditingItem(item);
                                setIsModalOpen(true);
                              },
                            },
                            {
                              label: "Xóa phiếu",
                              icon: <Trash2 className="w-4 h-4 text-red-500" />,
                              className: "text-red-600 border-t mt-1",
                              onClick: () => handleDelete(item.id),
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. MODAL */}
      {selectedApartmentId && (
        <CashFlowModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          apartmentId={selectedApartmentId}
          initialData={editingItem}
          onSubmit={editingItem ? handleUpdate : handleCreate}
        />
      )}
    </PageLayout>
  );
};

export default CashFlowPage;
