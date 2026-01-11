import React, { useEffect, useState } from "react";
import { X, Loader2, Trash2, QrCode, Plus } from "lucide-react";
import {
  apiGetPaymentsByBill,
  apiGetPaymentMethods,
  apiCreatePayment,
  apiCancelPayment,
} from "../../../features/resident/residentApi";
import type { Bill, Payment } from "../../../features/resident/Resident";
import { formatCurrency } from "../../../utils/format";
import { useToast } from "../../../hooks/useToast"; 

interface Props {
  bill: Bill;
  onClose: () => void;
  onOpenQR: (paymentId: number) => void;
}

const PaymentHistoryModal: React.FC<Props> = ({ bill, onClose, onOpenQR }) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const toast = useToast();

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const data = await apiGetPaymentsByBill(bill.id);
      setPayments(
        data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [bill.id]);

  const handleCreatePayment = async () => {
    try {
      setCreating(true);

      const methods = await apiGetPaymentMethods(bill.id);
      if (methods.length === 0) {
        toast.show("Không tìm thấy phương thức thanh toán phù hợp", "error");
        return;
      }
      const selectedMethod = methods[0].code;

      const newPayment = await apiCreatePayment({
        billId: bill.id,
        method: selectedMethod,
        amount: bill.totalAmount,
      });

      toast.show("Đã tạo giao dịch mới", "success");

      await fetchPayments();
      onOpenQR(newPayment.id);
    } catch (error) {
      toast.show("Lỗi tạo giao dịch", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleCancel = async (paymentId: number) => {
    if (!confirm("Bạn muốn hủy giao dịch này?")) return;
    try {
      await apiCancelPayment(paymentId);
      toast.show("Đã hủy giao dịch", "success");
      fetchPayments();
    } catch (error) {
      toast.show("Lỗi khi hủy", "error");
    }
  };

  const hasPending = payments.some((p) => p.status === "pending");

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h3 className="font-bold text-lg text-gray-800">
            Lịch sử giao dịch - Hóa đơn T{bill.month}/{bill.year}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-indigo-600" />
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              Chưa có giao dịch nào được tạo.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium">
                <tr>
                  <th className="px-3 py-3 rounded-l-lg">Mã GD</th>
                  <th className="px-3 py-3">Số tiền</th>
                  <th className="px-3 py-3">Ngày tạo</th>
                  <th className="px-3 py-3">Trạng thái</th>
                  <th className="px-3 py-3 rounded-r-lg text-right">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-3 py-3 font-medium text-gray-700">
                      #{p.id}
                    </td>
                    <td className="px-3 py-3 font-bold text-indigo-600">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-3 py-3 text-gray-500">
                      {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          p.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : p.status === "canceled"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {p.status === "paid"
                          ? "Thành công"
                          : p.status === "pending"
                          ? "Chờ TT"
                          : "Đã hủy"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right flex justify-end gap-2">
                      {p.status === "pending" && (
                        <>
                          <button
                            onClick={() => onOpenQR(p.id)}
                            className="p-1.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100"
                            title="Thanh toán ngay"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleCancel(p.id)}
                            className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100"
                            title="Hủy giao dịch"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          {/* Chỉ hiện nút tạo nếu không có giao dịch nào đang pending và bill chưa được trả hết */}
          {!hasPending && bill.status !== "paid" && (
            <button
              onClick={handleCreatePayment}
              disabled={creating}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Tạo thanh toán mới
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentHistoryModal;
