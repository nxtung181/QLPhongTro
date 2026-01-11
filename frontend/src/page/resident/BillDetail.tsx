import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { formatCurrency, formatDate, formatDateTime } from "../../utils/format";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Building,
    Calendar,
    Clock,
    User,
    CreditCard,
    History,
    Receipt,
    Banknote,
    MapPin,
    Printer
} from "lucide-react";
import {
    fetchBillDetails,
    fetchPaymentMethods,
} from "../../features/resident/residentSlice";
import { confirmBills } from "../../features/bill/billSlice";
import type { RootState } from "../../config/store";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import PaymentModal from "./components/PaymentModal";
import {
    getResidentStatusColor,
    getResidentStatusText,
} from "../../utils/getStatus";
import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";

const BillDetail: React.FC = () => {
    const { billId } = useParams<{ billId: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const confirm = useConfirm();
    const toast = useToast();

    const { user } = useAppSelector((state) => state.user);
    const userRoles = user.roles?.map((r) => r.name) || [];
    const isLandlord = userRoles.includes("landlord") || userRoles.includes("admin");

    const bill = useSelector((state: RootState) => state.resident.billDetail);
    const paymentMethods = useSelector((state: RootState) => state.resident.paymentMethods);
    const loadingStatus = useSelector((state: RootState) => state.resident.loadingStatus);
    const error = useSelector((state: RootState) => state.resident.error);

    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("cash");
    const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);

    useEffect(() => {
        if (!billId) return;
        dispatch(fetchBillDetails(Number(billId)));
    }, [billId, dispatch]);

    useEffect(() => {
        if (bill?.id && !isLandlord) {
            dispatch(fetchPaymentMethods(bill.id));
        }
    }, [bill?.id, dispatch, isLandlord]);

    const handleLandlordConfirmCash = async () => {
        setPaymentModalOpen(true);
    };

    if (loadingStatus === "loading")
        return (
            <div className="flex justify-center items-center h-screen text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mr-2"></div>
                Đang tải thông tin hóa đơn...
            </div>
        );
    if (error)
        return (
            <div className="flex flex-col items-center justify-center h-screen text-red-500">
                <AlertCircle className="w-12 h-12 mb-2" />
                <p>{error}</p>
                <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline">Quay lại</button>
            </div>
        );
    if (!bill)
        return <div className="text-center py-20 text-gray-500">Không tìm thấy hóa đơn.</div>;

    const isPaid = bill.status === "paid";
    const isDraft = bill.status === "draft";
    console.log(isDraft, isPaid)

    const paymentStatusConfig: Record<string, { label: string; className: string }> = {
        pending: { label: "Đang chờ", className: "text-yellow-700 bg-yellow-50 border-yellow-200" },
        paid: { label: "Thành công", className: "text-green-700 bg-green-50 border-green-200" },
        failed: { label: "Thất bại", className: "text-red-700 bg-red-50 border-red-200" },
        cancel: { label: "Đã hủy", className: "text-gray-600 bg-gray-100 border-gray-200" },
    };

    const handleConfirmBill = async (bill: any) => {
        const ok = await confirm.show(
            `Phát hành hoá đơn cho phòng ${bill.room.name}?`
        );
        if (!ok) return;
        try {
            await dispatch(confirmBills([bill.id])).unwrap();
            dispatch(fetchBillDetails(Number(bill.id)));
            toast.show("Đã phát hành!", "success");
        } catch (err) {
            toast.show("Phát hành thất bại", "error");
        }
    };


    const printStyles = `
        @media print {
        body {
            visibility: hidden;
        }

        .no-print {
            display: none !important;
        }

        #printable-invoice {
            visibility: visible;
            position: absolute;
            inset: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            background: white;
            box-shadow: none !important;
            border: none !important;
        }

        #printable-invoice * {
            visibility: visible;
        }

        tr {
            page-break-inside: avoid;
        }
        }
    `;

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
            <style>{printStyles}</style>
            <div className="sticky top-0 z-20 bg-white border-b no-print">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Quay lại
                    </button>

                    <div className="flex gap-3">
                        <button
                            onClick={() => window.print()}
                            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
                        >
                            <Printer className="w-4 h-4" />
                            In hóa đơn
                        </button>

                        {isDraft && (
                            <button
                                onClick={() => handleConfirmBill(bill)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Xác nhận & Phát hành
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex justify-between">
                <div id="printable-invoice">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
                        <div className={`h-1.5 w-full ${isPaid ? "bg-green-500" : "bg-orange-500"}`}></div>

                        <div className="p-6 md:p-8">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <div>
                                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-1 uppercase tracking-wide font-semibold">
                                        <Receipt className="w-4 h-4" /> Hóa đơn tiền nhà
                                    </div>
                                    <h1 className="text-3xl font-bold text-gray-800">
                                        Tháng {bill.month}/{bill.year}
                                    </h1>
                                </div>

                                <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${getResidentStatusColor(bill.status)} bg-opacity-10`}>
                                    {isPaid ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                                    <span className="font-bold text-sm uppercase">{getResidentStatusText(bill.status)}</span>
                                </div>
                            </div>

                            <hr className="border-gray-100 mb-6" />

                            {/* Info Grid */}
                            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6`}>
                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1"><Building className="w-3 h-3" /> Phòng / Tòa nhà</p>
                                    <p className="font-medium text-gray-800">{bill.room?.name} - {bill.room?.apartment?.name}</p>
                                    <p className="text-xs text-gray-500 truncate" title={bill.room?.apartment?.address}><MapPin className="w-3 h-3 inline mr-1" />{bill.room?.apartment?.address}</p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1"><User className="w-3 h-3" /> Người thuê</p>
                                    <p className="font-medium text-gray-800">
                                        {bill.billTenants?.map((bt: any) => bt.tenant.name).join(", ") || "N/A"}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1"><Calendar className="w-3 h-3" /> Ngày tạo</p>
                                    <p className="font-medium text-gray-800">{formatDate(bill.createdAt)}</p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-gray-400 uppercase font-semibold flex items-center gap-1"><Clock className="w-3 h-3" /> Hạn thanh toán</p>
                                    <p className={`font-medium ${!isPaid ? "text-red-600" : "text-gray-800"}`}>
                                        {formatDate(bill.dueDate)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <Receipt className="w-5 h-5 text-gray-400" /> Chi tiết dịch vụ
                            </h2>
                        </div>

                        <div className="p-0">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-3 text-left w-1/2">Dịch vụ</th>
                                        <th className="px-6 py-3 text-right">Đơn giá</th>
                                        <th className="px-6 py-3 text-right">SL</th>
                                        <th className="px-6 py-3 text-right">Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {bill.items.map((item: any) => (
                                        <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-700">{item.description === 'rent' ? 'Tiền thuê phòng' : item.description}</td>
                                            <td className="px-6 py-4 text-right text-gray-500">{formatCurrency(item.unitAmount)}</td>
                                            <td className="px-6 py-4 text-right text-gray-500">{item.quantity}</td>
                                            <td className="px-6 py-4 text-right font-semibold text-gray-800">{formatCurrency(item.amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="bg-gray-50 p-6 border-t border-gray-100">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-gray-500">Tổng tiền hóa đơn</span>
                                <span className="text-lg font-bold text-gray-800">{formatCurrency(bill.totalAmount)}</span>
                            </div>
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-gray-500">Đã thanh toán</span>
                                <span className="text-lg font-bold text-green-600">
                                    {formatCurrency(bill.paidAmount > bill.totalAmount ? bill.totalAmount : bill.paidAmount)}
                                </span>
                            </div>

                            <hr className="border-gray-200 border-dashed my-3" />

                            <div className="flex justify-between items-center">
                                <span className="font-bold text-gray-700">Cần thanh toán</span>
                                <span className={`text-xl font-bold ${bill.totalAmount - bill.paidAmount > 0 ? "text-red-600" : "text-green-600"}`}>
                                    {bill.totalAmount - bill.paidAmount > 0
                                        ? formatCurrency(bill.totalAmount - bill.paidAmount)
                                        : "0 đ (Hoàn tất)"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                {!isPaid && !isDraft && (
                    <div className="bg-white">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
                            {isLandlord ? (
                                <>
                                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-green-600" /> Xác nhận thanh toán
                                    </h2>
                                    <div className="space-y-4">
                                        <div className="bg-yellow-50 p-4 rounded-xl text-sm text-yellow-800 border border-yellow-100">
                                            <p>Khách thuê đang nợ: <strong>{formatCurrency(bill.totalAmount - bill.paidAmount)}</strong></p>
                                            <p className="mt-1">Xác nhận sau khi đã nhận đủ tiền mặt từ khách.</p>
                                        </div>
                                        <button
                                            onClick={handleLandlordConfirmCash}
                                            className="w-full bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 active:scale-[0.98] transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                                        >
                                            <Banknote className="w-5 h-5" />
                                            Đã thu tiền mặt
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-green-600" /> Thanh toán ngay
                                    </h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Hình thức thanh toán</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full appearance-none border border-gray-300 rounded-xl px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                                                    value={selectedPaymentMethod}
                                                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                                                >
                                                    {paymentMethods.map((method: string) => (
                                                        <option key={method} value={method}>
                                                            {method === "cash" ? "Tiền mặt" : "Chuyển khoản Ngân hàng"}
                                                        </option>
                                                    ))}
                                                </select>
                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            className="w-full bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 active:scale-[0.98] transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                                            onClick={() => setPaymentModalOpen(true)}
                                        >
                                            <CreditCard className="w-5 h-5" />
                                            Tiến hành thanh toán
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {bill.payments?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <History className="w-5 h-5 text-gray-400" /> Lịch sử giao dịch
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left">Thời gian</th>
                                    <th className="px-6 py-3 text-left">Phương thức</th>
                                    <th className="px-6 py-3 text-left">Trạng thái</th>
                                    <th className="px-6 py-3 text-right">Số tiền</th>
                                    <th className="px-6 py-3 text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {bill.payments.map((p: any) => {
                                    const statusCfg = paymentStatusConfig[p.status] || paymentStatusConfig.cancel;
                                    const isPending = p.status === "pending";
                                    return (
                                        <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-gray-600">
                                                {formatDateTime(p.createdAt)}
                                            </td>
                                            <td className="px-6 py-4 text-gray-800 font-medium">
                                                {p.method === "cash" ? "Tiền mặt" : "Chuyển khoản"}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusCfg.className}`}>
                                                    {statusCfg.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-gray-800">
                                                {formatCurrency(p.amount)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedPaymentId(p.id);
                                                        setPaymentModalOpen(true);
                                                    }}
                                                    className={`text-xs font-medium underline ${isPending ? "text-green-600 hover:text-green-700" : "text-blue-600 hover:text-blue-700"}`}
                                                >
                                                    {isPending ? "Thanh toán ngay" : "Chi tiết"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {paymentModalOpen && (
                <PaymentModal
                    billId={bill.id}
                    paymentId={selectedPaymentId}
                    amount={bill.totalAmount - bill.paidAmount}
                    billTitle={`Hóa đơn T${bill.month}/${bill.year}`}
                    method={selectedPaymentMethod}
                    isLandlord={isLandlord}
                    onClose={() => {
                        setPaymentModalOpen(false);
                        setSelectedPaymentId(null);
                    }}
                    onPaymentCreated={() => {
                        dispatch(fetchBillDetails(bill.id));
                    }}
                    onPaymentChange={() => {
                        dispatch(fetchBillDetails(bill.id));
                    }}
                />
            )}
        </div>
    );
};

export default BillDetail;