import React from "react";
import {
  X,
  Printer,
  CheckCircle,
  Building2,
  MapPin,
  Phone,
} from "lucide-react";
import type { Bill } from "../../../features/bill/Bill";
import { formatCurrency } from "../../../utils/format";

interface BillInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: Bill | null;
  onConfirm?: (bill: Bill) => void;
}

const BillInvoiceModal: React.FC<BillInvoiceModalProps> = ({
  isOpen,
  onClose,
  bill,
  onConfirm,
}) => {
  if (!isOpen || !bill) return null;

  const printStyles = `
    @media print {
      /* Ẩn toàn bộ body mặc định */
      body {
        visibility: hidden;
        overflow: visible !important; /* Cho phép cuộn để in nhiều trang */
      }
      
      /* Ẩn các thành phần không cần thiết */
      .no-print {
        display: none !important;
      }

      /* Thiết lập vùng in */
      #printable-invoice {
        visibility: visible;
        position: absolute; /* Dùng absolute thay vì fixed để in được nhiều trang */
        left: 0;
        top: 0;
        width: 100%;
        margin: 0;
        padding: 0;
        background: white;
        z-index: 9999; /* Đảm bảo luôn nằm trên cùng */
        
        /* Reset các thuộc tính shadow/border của giao diện web */
        box-shadow: none !important;
        border: none !important;
      }

      /* Đảm bảo nội dung con hiển thị */
      #printable-invoice * {
        visibility: visible;
      }
      
      /* Ngắt trang thông minh (tránh cắt đôi dòng trong bảng) */
      tr {
        page-break-inside: avoid;
      }
    }
  `;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <style>{printStyles}</style>

      {/* Wrapper Modal */}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header (Web only - class no-print sẽ ẩn khi in) */}
        <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50 no-print">
          <h3 className="font-bold text-gray-800 text-lg">Chi tiết Hóa đơn</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto bg-gray-100 flex-1 p-4 md:p-8">
          {/* --- KHU VỰC IN (ID="printable-invoice") --- */}
          <div
            id="printable-invoice"
            className="bg-white mx-auto max-w-[210mm] min-h-[297mm] p-8 md:p-12 shadow-lg text-gray-800 relative"
          >
            {/* Header Hóa đơn */}
            <div className="flex justify-between items-start border-b-2 border-green-600 pb-6 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-8 h-8 text-green-600" />
                  <span className="text-xl font-bold text-green-900 uppercase">
                    SKY APARTMENT
                  </span>
                </div>
                <div className="text-sm text-gray-500 space-y-1">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" /> 123 Đường ABC, Quận XYZ,
                    TP.HCM
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5" /> 0909.123.456
                  </p>
                </div>
              </div>

              <div className="text-right">
                <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">
                  HÓA ĐƠN
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Số:{" "}
                  <span className="font-mono font-bold text-black">
                    #{bill.id.toString().padStart(6, "0")}
                  </span>
                </p>
                <p className="text-sm text-gray-500">
                  Ngày lập:{" "}
                  {new Date(bill.createdAt).toLocaleDateString("vi-VN")}
                </p>
                <div className="mt-2 inline-block px-3 py-1 rounded bg-green-50 text-green-700 font-bold text-sm border border-green-100">
                  Tháng {bill.month}/{bill.year}
                </div>
              </div>
            </div>

            {/* Thông tin khách hàng */}
            <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 uppercase text-xs font-bold mb-1">
                    Phòng
                  </p>
                  <p className="font-bold text-lg text-gray-800">
                    {bill.room.name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 uppercase text-xs font-bold mb-1">
                    Khách thuê
                  </p>
                  <p className="font-bold text-gray-800">
                    {bill.tenant?.name || "Khách lẻ"}
                  </p>
                </div>
              </div>
            </div>

            {/* Bảng Chi tiết */}
            <table className="w-full text-sm mb-8">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="py-3 px-4 text-left rounded-tl-lg font-semibold w-12">
                    STT
                  </th>
                  <th className="py-3 px-4 text-left font-semibold">
                    Hạng mục
                  </th>
                  <th className="py-3 px-4 text-center font-semibold w-20">
                    SL
                  </th>
                  <th className="py-3 px-4 text-right font-semibold w-32">
                    Đơn giá
                  </th>
                  <th className="py-3 px-4 text-right rounded-tr-lg font-semibold w-36">
                    Thành tiền
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 border-x border-b border-gray-200">
                <tr key={bill.room.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-500 text-center">1</td>
                  <td className="py-3 px-4 font-medium text-gray-800">
                    Tiền phòng
                  </td>
                  <td className="py-3 px-4 text-center text-gray-600">1</td>
                  <td className="py-3 px-4 text-right text-gray-600">
                    {formatCurrency(bill.roomPrice)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-gray-800">
                    {formatCurrency(bill.roomPrice)}
                  </td>
                </tr>
                {bill.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-500 text-center">
                      {idx + 2}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-center text-gray-600">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {formatCurrency(item.unitAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-gray-800">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tổng tiền */}
            <div className="flex justify-end mb-10">
              <div className="w-1/2 min-w-[250px]">
                <div className="flex justify-between py-2 border-b border-gray-100 text-sm">
                  <span className="text-gray-500">Cộng tiền hàng:</span>
                  <span className="font-medium">
                    {formatCurrency(bill.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between py-3 items-center">
                  <span className="font-bold text-gray-800 text-lg">
                    TỔNG CỘNG:
                  </span>
                  <span className="font-bold text-2xl text-green-700">
                    {formatCurrency(bill.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="grid grid-cols-2 gap-8 border-t border-gray-200 pt-8">
              <div>
                <h4 className="font-bold text-gray-800 text-sm mb-2 uppercase">
                  Thông tin chuyển khoản
                </h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    Ngân hàng: <span className="font-semibold">MB Bank</span>
                  </p>
                  <p>
                    Số tài khoản:{" "}
                    <span className="font-semibold text-black">
                      9999.8888.6666
                    </span>
                  </p>
                  <p>
                    Chủ tài khoản:{" "}
                    <span className="font-semibold uppercase">
                      NGUYEN VAN A
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm text-gray-600">
                  Hạn thanh toán:{" "}
                  <span className="font-bold text-red-600">
                    {bill.dueDate
                      ? new Date(bill.dueDate).toLocaleDateString("vi-VN")
                      : "..."}
                  </span>
                </p>
                <p className="text-xs text-gray-500 mt-2 italic">
                  Xin cảm ơn quý khách!
                </p>
              </div>
            </div>

            {bill.status === "paid" && (
              <div className="absolute bottom-40 right-20 opacity-20 rotate-[-15deg] pointer-events-none border-4 border-red-600 text-red-600 font-black text-6xl px-4 py-2 rounded-xl uppercase tracking-widest">
                PAID
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions (Web only) */}
        <div className="p-4 bg-white border-t flex justify-end gap-3 no-print z-10">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
          >
            <Printer className="w-4 h-4" /> In hóa đơn
          </button>

          {bill.status === "draft" && onConfirm && (
            <button
              onClick={() => onConfirm(bill)}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm font-medium"
            >
              <CheckCircle className="w-4 h-4" /> Xác nhận & Phát hành
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BillInvoiceModal;
