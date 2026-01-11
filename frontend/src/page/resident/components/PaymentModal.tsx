import React, { useCallback, useEffect, useState } from "react";
import { X, CheckCircle, Loader2, ScanLine, XCircle, AlertCircle } from "lucide-react";
import { usePaymentSocket } from "../../../hooks/usePaymentSocket";
import { apiCancelPayment, apiCreatePayment, apiGetPayment, apiPaidPayment } from "../../../features/resident/residentApi";

interface Props {
  billId: number;
  amount: number;
  billTitle: string;
  method: string;
  paymentId?: number | null;
  isLandlord: boolean;
  onClose: () => void;
  onPaymentChange: () => void;
  onPaymentCreated?: () => void;
}

const PaymentModal: React.FC<Props> = ({
  billId,
  amount,
  billTitle,
  method,
  paymentId,
  isLandlord,
  onClose,
  onPaymentChange,
  onPaymentCreated,
}) => {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState<any | null>(null);
  const [inputAmount, setInputAmount] = useState<number>(amount);

  const hasCreatedRef = React.useRef(false);

  useEffect(() => {
    if (hasCreatedRef.current) return;
    hasCreatedRef.current = true;
    const createQR = async () => {
      try {
        let data: any;

        if (paymentId) {
          data = await apiGetPayment(paymentId);
        } else {
          data = await apiCreatePayment(billId, method);
          onPaymentCreated?.();
        }
        setPaymentData(data);
      } catch (error) {
        console.error("Lỗi tạo QR:", error);
      } finally {
        setLoading(false);
      }
    };
    createQR();
  }, [billId, method, paymentId]);

  const handlePaymentChange = useCallback(() => {
    onPaymentChange();
  }, [onPaymentChange]);

  const handleSocketMessage = useCallback(
    (data: { status?: string; amount?: number }) => {
      if (!data?.status) return;

      setPaymentData((prev: any) => ({
        ...prev,
        payment: {
          ...prev.payment,
          status: data.status,
          amount: data.amount,
        },
      }));
      handlePaymentChange();
    },
    []
  );

  usePaymentSocket(
    paymentData?.payment?.id || null,
    token || "",
    handleSocketMessage
  );

  const handleCancelPayment = async () => {
    if (!paymentData?.payment?.id) return;

    try {
      const data: any = await apiCancelPayment(paymentData.payment.id);
      setPaymentData((prev: any) => ({
        ...prev,
        payment: {
          ...prev.payment,
          status: data.status,
        },
      }));
      handlePaymentChange();
    } catch (error) {
      console.error("Lỗi hủy thanh toán:", error);
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentData?.payment?.id) return;
    try {
      await apiPaidPayment(paymentData.payment.id, inputAmount);
      handlePaymentChange();
    } catch (error) {
      console.error("Lỗi xác nhận thanh toán:", error);
    }
  };

  const paymentStatus = paymentData?.payment?.status;
  const paymentMethod = paymentData?.payment?.method;
  const bankInfo = paymentData?.payment?.bill?.room?.apartment;

  const renderPaymentStatus = () => {
    if (paymentStatus === "paid") {
      return (
        <div className="py-10 text-center animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">
            Thanh toán thành công!
          </h3>
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-gray-600">Số tiền đã thanh toán</p>
            <p className="text-2xl font-bold text-green-700">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(
                paymentData?.payment?.amount || 0
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Đóng
          </button>
        </div>
      );
    }

    if (paymentStatus === "canceled") {
      return (
        <div className="py-10 text-center">
          <div className="w-20 h-20 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">
            Giao dịch đã bị hủy
          </h3>
          <button
            onClick={onClose}
            className="mt-6 w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Đóng
          </button>
        </div>
      );
    }

    if (paymentStatus === "failed") {
      return (
        <div className="py-10 text-center">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">
            Thanh toán thất bại
          </h3>
          <p className="text-gray-500 mt-2">
            Đã xảy ra lỗi trong quá trình thanh toán.
          </p>
          <button
            onClick={onClose}
            className="mt-6 w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Đóng
          </button>
        </div>
      );
    }

    if (paymentStatus === "pending" && paymentMethod === "banking") {
      return (
        <div>
          <div className="flex gap-6 mb-6">
            {/* Bên trái: Mã QR */}
            <div className="flex-shrink-0">
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
                <img
                  src={paymentData.QRCodeUrl}
                  alt="VietQR"
                  className="w-48 h-48 rounded-lg"
                />
                <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500 animate-pulse">
                  <ScanLine className="w-4 h-4" />
                  <span>Đang chờ quét mã</span>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Số tiền thanh toán</p>
                <p className="text-2xl font-bold text-green-700">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(amount)}
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold text-gray-800 text-sm mb-3">
                  Thông tin tài khoản nhận
                </h4>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Ngân hàng</p>
                  <p className="font-semibold text-gray-800">
                    {bankInfo?.bankName || "Ngân hàng"} ({bankInfo?.bankShortName || "N/A"})
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Số tài khoản</p>
                  <p className="font-mono font-semibold text-gray-800">
                    {bankInfo?.bankAccountNumber || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Chủ tài khoản</p>
                  <p className="font-semibold text-gray-800">
                    {bankInfo?.bankOwnerName || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Nội dung</p>
                  <p className="font-mono text-sm text-gray-700 bg-white px-2 py-1 rounded border border-gray-200">
                    TTHD{paymentData?.payment?.id || ""}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Hướng dẫn:</span> Mở ứng dụng ngân hàng (VCB, MBBank, Techcombank...) hoặc ví điện tử, chọn quét mã QR và thanh toán.
            </p>
          </div>

          <button
            onClick={handleCancelPayment}
            className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Hủy giao dịch
          </button>
        </div>
      );
    }

    if (paymentStatus === "pending") {
      return (
        <div className="py-4 text-center">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-gray-600">Số tiền cần thanh toán</p>
            <p className="text-3xl font-bold text-yellow-700">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(amount)}
            </p>
          </div>
          {isLandlord ?
            <div className="flex justify-center align-center gap-4">
              <p className="text-xl text-black">Số tiền đã thanh toán</p>
              <input
                type="number"
                className="border text-xl border-gray-300 rounded-lg py-2 px-4"
                placeholder="Số tiền"
                value={inputAmount}
                onChange={(e) => setInputAmount(Number(e.target.value))}
              />
            </div>
            :
            <>
              <div className="w-20 h-20 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-10 h-10 animate-spin" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">
                Vui lòng chờ chủ trọ xác nhận thanh toán
              </h3>

            </>
          }
          <div className="flex justify-center align-center gap-4 mt-6">
            <button
              onClick={handleCancelPayment}
              className="mt-6 w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Hủy giao dịch
            </button>
            {isLandlord &&
              <button
                onClick={handleConfirmPayment}
                className="mt-6 w-full border-0 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Xác nhận thanh toán
              </button>
            }
          </div>
        </div>
      );
    }

    return (
      <div className="py-10 text-center">
        <p className="text-gray-500 mb-4">
          Không thể hiển thị thông tin thanh toán.
        </p>
        <button
          onClick={onClose}
          className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
        >
          Đóng
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative">
        <div className="bg-gradient-to-r from-green-600 to-green-500 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10"
          >
            <X className="w-6 h-6" />
          </button>
          <h3 className="text-2xl font-bold mb-1">Thanh toán hóa đơn</h3>
          <p className="text-green-50">{billTitle}</p>
          <div className="mt-4 inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
            <span className="text-sm">Phương thức thanh toán:</span>
            <span className="font-semibold ml-2">
              {paymentMethod === "banking" ? "Chuyển khoản" : "Tiền mặt"}
            </span>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-20 text-green-600 flex flex-col items-center gap-3">
              <Loader2 className="w-12 h-12 animate-spin" />
              <span className="text-base font-medium">
                Đang tải thông tin thanh toán...
              </span>
            </div>
          ) : (
            renderPaymentStatus()
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;