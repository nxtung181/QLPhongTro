import React, { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Funnel,
  Trash,
  Receipt,
  ChevronLeft,
  ChevronRight,
  Eye,
  Send,
  Loader2,
  CheckSquare,
  PlusCircle,
} from "lucide-react";
import PageLayout from "../../components/layout/PageLayout";
import PageToolbar from "../../components/layout/PageToolBar";
import ActionMenu, {
  type ActionMenuItem,
} from "../../components/common/ActionMenu";
import BulkCreateBillModal from "./components/BulkCreateBillModal";

import { formatCurrency, formatMonthYear } from "../../utils/format";
import { fetchRooms } from "../../features/room/roomSlice";
import {
  fetchBills,
  deleteBill,
  confirmBills,
  addBill,
  payBill,
} from "../../features/bill/billSlice";

import type { Bill, BillStatusFilter } from "../../features/bill/Bill";
import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const statusInfoMap: any = {
    paid: {
      text: "Đã thu tiền",
      className: "bg-green-100 text-green-700 border-green-200",
    },
    partial: {
      text: "Thanh toán một phần",
      className: "bg-yellow-100 text-yellow-700 border-yellow-200",
    },
    pending: {
      text: "Chờ thanh toán",
      className: "bg-orange-100 text-orange-700 border-orange-200",
    },
    draft: {
      text: "Bản nháp",
      className: "bg-gray-100 text-gray-600 border-gray-200 border-dashed",
    },
    issued: {
      text: "Đã phát hành",
      className: "bg-blue-100 text-blue-700 border-blue-200",
    },
    overdue: {
      text: "Quá hạn",
      className: "bg-red-100 text-red-700 border-red-200",
    },
  };
  const info = statusInfoMap[status] || {
    text: status,
    className: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${info.className} whitespace-nowrap`}
    >
      {info.text}
    </span>
  );
};

const BillPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const { user } = useAppSelector((state) => state.user);
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms } = useAppSelector((state) => state.room);
  const {
    bills,
    loadingStatus: billLoading,
    error,
  } = useAppSelector((state) => state.bill);

  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const [targetDate, setTargetDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<BillStatusFilter | "all">(
    "all"
  );
  const [selectedBillIds, setSelectedBillIds] = useState<number[]>([]);
  const [isProcessingBulk, setIsProcessingBulk] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const targetMonth = targetDate.getMonth() + 1;
  const targetYear = targetDate.getFullYear();

  useEffect(() => {
    if (selectedApartmentId) {
      dispatch(fetchRooms(selectedApartmentId));
      handleFetchBills();
    }
  }, [dispatch, selectedApartmentId, targetMonth, targetYear]);

  const handleFetchBills = () => {
    if (selectedApartmentId) {
      dispatch(
        fetchBills({
          apartmentId: selectedApartmentId,
          month: targetMonth,
          year: targetYear,
        })
      );
      setSelectedBillIds([]);
    }
  };

  const roomsWithoutBill = useMemo(() => {
    const existingBillRoomIds = bills.map((b) => b.room.id);
    return rooms.filter(
      (room) =>
        !existingBillRoomIds.includes(room.id) && room.status === "occupied"
    );
  }, [rooms, bills]);

  const filteredBills = useMemo(() => {
    let result = [...bills];
    if (statusFilter !== "all")
      result = result.filter((b) => b.status === statusFilter);
    const q = searchTerm.toLowerCase();
    if (q) {
      result = result.filter((b) => {
        const roomName = b.room.name.toLowerCase() || "";
        const tenantName = b.tenant?.name?.toLowerCase() || "";
        return roomName.includes(q) || tenantName.includes(q);
      });
    }
    result.sort((a, b) => a.room.name.localeCompare(b.room.name));
    return result;
  }, [bills, statusFilter, searchTerm]);

  const draftBillsInView = useMemo(
    () => filteredBills.filter((b) => b.status === "draft"),
    [filteredBills]
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedBillIds(draftBillsInView.map((b) => b.id));
    else setSelectedBillIds([]);
  };

  const handleSelectRow = (id: number) => {
    setSelectedBillIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkCreate = async (roomIds: number[]) => {
    try {
      const promises = roomIds.map((roomId) =>
        dispatch(
          addBill({ roomId, month: targetMonth, year: targetYear })
        ).unwrap()
      );
      await Promise.all(promises);
      toast.show(`Đã tạo thành công ${roomIds.length} hóa đơn!`, "success");
      handleFetchBills();
    } catch (error) {
      console.error(error);
      toast.show("Có lỗi xảy ra khi tạo hóa đơn.", "error");
    }
  };

  const handleBulkPublish = async () => {
    if (selectedBillIds.length === 0) return;
    if (
      await confirm.show(
        `Bạn có chắc muốn PHÁT HÀNH ${selectedBillIds.length} hóa đơn đã chọn?`
      )
    ) {
      setIsProcessingBulk(true);
      try {
        await dispatch(confirmBills(selectedBillIds)).unwrap();
        toast.show("Đã phát hành thành công!", "success");
        handleFetchBills();
      } catch (error) {
        toast.show("Có lỗi xảy ra.", "error");
        handleFetchBills();
      } finally {
        setIsProcessingBulk(false);
      }
    }
  };

  const handleDelete = async (billId: number) => {
    if (await confirm.show("Bạn có chắc chắn muốn xóa hóa đơn này?")) {
      await dispatch(deleteBill(billId));
      toast.show("Xoá thành công!", "success");
      handleFetchBills();
    }
  };

  const handleConfirmBill = async (bill: Bill) => {
    if (await confirm.show(`Phát hành hoá đơn cho phòng ${bill.room.name}?`)) {
      await dispatch(confirmBills([bill.id])).unwrap();
      handleFetchBills();
      toast.show("Đã phát hành!", "success");
    }
  };

  const handleViewDetail = (bill: Bill) => {
    navigate(`/bill/${bill.id}`);
  };

  const getActions = (bill: Bill): ActionMenuItem[] => {
    const actions: ActionMenuItem[] = [
      {
        label: "Xem chi tiết",
        icon: <Eye className="w-4 h-4 text-green-600" />,
        onClick: () => handleViewDetail(bill)
      },
    ];
    if (bill.status === "draft") {
      actions.push({
        label: "Phát hành",
        icon: <Send className="w-4 h-4 text-green-600" />,
        onClick: () => handleConfirmBill(bill),
      });
    }
    actions.push({
      label: "Xóa",
      icon: <Trash className="w-4 h-4 text-red-600" />,
      className: "text-red-600 border-t mt-1",
      onClick: () => handleDelete(bill.id),
    });
    return actions;
  };

  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Danh sách Hóa đơn"
      pageIcon={Receipt}
      loadingStatus={billLoading}
      error={error}
    >
      <PageToolbar>
        <div className="w-full grid grid-cols-1 md:grid-cols-4 justify-between items-center gap-4">
          {/* Select Month */}
          <div className="flex justify-center items-center gap-2 col-span-1 bg-white py-1 px-2 rounded-lg border border-gray-200 shadow-sm">
            <button
              onClick={() =>
                setTargetDate((d) => {
                  const n = new Date(d);
                  n.setMonth(n.getMonth() - 1);
                  return n;
                })
              }
              className="p-1.5 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 text-sm font-bold text-green-700 min-w-[100px] text-center">
              {formatMonthYear(targetDate)}
            </span>
            <button
              onClick={() =>
                setTargetDate((d) => {
                  const n = new Date(d);
                  n.setMonth(n.getMonth() + 1);
                  return n;
                })
              }
              className="p-1.5 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full col-span-1">
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          </div>

          {/* Filter Status */}
          <div className="relative col-span-1">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full pl-8 pr-8 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 bg-white text-sm"
            >
              <option value="all">Tất cả</option>
              <option value="draft">Bản nháp</option>
              <option value="pending">Chờ thanh toán</option>
              <option value="partial">Thanh toán 1 phần</option>
              <option value="paid">Đã thu tiền</option>
            </select>
            <Funnel className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
          </div>

          {/* Button Tạo Mới */}
          <div className="col-span-1">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition font-medium text-sm shadow-sm"
            >
              <PlusCircle size={18} /> Lập hóa đơn mới
            </button>
          </div>
        </div>
      </PageToolbar>

      {/* SelectBar */}
      {selectedBillIds.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <CheckSquare size={12} /> {selectedBillIds.length}
            </span>
            <span className="text-sm text-blue-900 font-medium">
              hóa đơn (Nháp) đang chọn
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedBillIds([])}
              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-white rounded-md border border-transparent hover:border-gray-200"
            >
              Hủy chọn
            </button>
            <button
              onClick={handleBulkPublish}
              disabled={isProcessingBulk}
              className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white text-sm font-bold rounded-md hover:bg-blue-700 shadow-sm disabled:opacity-70"
            >
              {isProcessingBulk ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}{" "}
              Phát hành
            </button>
          </div>
        </div>
      )}

      {/* Table Body */}
      <div className="mt-4 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 w-10 text-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer w-4 h-4 disabled:opacity-50"
                    onChange={handleSelectAll}
                    checked={
                      draftBillsInView.length > 0 &&
                      selectedBillIds.length === draftBillsInView.length
                    }
                    disabled={draftBillsInView.length === 0}
                  />
                </th>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3 text-right">Tiền phòng</th>
                <th className="px-4 py-3 text-right">Dịch vụ</th>
                <th className="px-4 py-3 text-right">Tổng cộng</th>
                <th className="px-4 py-3 text-center">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBills.length > 0 ? (
                filteredBills.map((bill) => (
                  <tr
                    key={bill.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      selectedBillIds.includes(bill.id) ? "bg-blue-50/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer w-4 h-4 disabled:opacity-30 disabled:cursor-not-allowed"
                        checked={selectedBillIds.includes(bill.id)}
                        onChange={() => handleSelectRow(bill.id)}
                        disabled={bill.status !== "draft"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-gray-800">
                        {bill.room.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Tầng {bill.room.floor || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {formatCurrency(bill.roomPrice)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {formatCurrency(bill.totalServiceCost)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-green-600">
                      {formatCurrency(bill.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={bill.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end">
                        <ActionMenu actions={getActions(bill)} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    <Receipt className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                    <p>Không tìm thấy hóa đơn nào.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BulkCreateBillModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        month={targetMonth}
        year={targetYear}
        rooms={roomsWithoutBill}
        onCreate={handleBulkCreate}
      />
    </PageLayout>
  );
};

export default BillPage;
