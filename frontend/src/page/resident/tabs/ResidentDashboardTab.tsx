import {
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  LogOut,
  Repeat,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

import type {
  Bill,
  ResidentRoom,
  Roommate,
} from "../../../features/resident/Resident";
import { formatCurrency, formatDate } from "../../../utils/format";
import { getResidentStatusColor as getStatusColor } from "../../../utils/getStatus";
import { getResidentStatusText as getStatusText } from "../../../utils/getStatus";
import { useNavigate } from "react-router-dom";
import type { User } from "../../../features/user/User";

interface ResidentDashboardTabProps {
  selectedRoom: ResidentRoom;
  roommates: Roommate[];
  bills: Bill[];
  handleLogout: () => void;
  user: User;
}

const ResidentDashboardTab: React.FC<ResidentDashboardTabProps> = ({
  selectedRoom,
  roommates,
  bills,
  handleLogout,
  user,
}) => {
  const navigate = useNavigate();

  const billList = bills.filter((bill) => bill.status !== "draft");

  const sortedRoommates = [...roommates].sort((a, b) => b.isMain - a.isMain);
  const unpaidBills = bills.filter(
    (b) => b.status === "issued" || b.status === "overdue"
  );
  const totalDebt = unpaidBills.reduce(
    (acc, bill) => acc + bill.totalAmount,
    0
  );

  return (
    <>
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-5">
          <FileText className="w-5 h-5 text-green-600" />
          Chi tiết Hợp đồng
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 mb-1 font-medium uppercase">
              Ngày bắt đầu
            </p>
            <p className="font-bold text-gray-800 text-sm md:text-base">
              {formatDate(selectedRoom.contract.startDate)}
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 mb-1 font-medium uppercase">
              Ngày kết thúc
            </p>
            <p className="font-bold text-gray-800 text-sm md:text-base">
              {formatDate(selectedRoom.contract.endDate)}
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 mb-1 font-medium uppercase">
              Thời hạn thuê
            </p>
            <p className="font-bold text-gray-800 text-sm md:text-base flex items-center gap-1">
              <Clock className="w-4 h-4 text-gray-400" />{" "}
              {selectedRoom.contract.rentPeriod || 12} tháng
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-500 mb-1 font-medium uppercase">
              Tiền cọc
            </p>
            <p className="font-bold text-green-600 text-sm md:text-base">
              {formatCurrency(selectedRoom.contract.depositAmount)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-yellow-500" />
              Dịch vụ & Giá
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-100">
                <span className="text-green-900 font-medium text-sm">
                  Tiền thuê nhà
                </span>
                <span className="font-bold text-green-700">
                  {formatCurrency(selectedRoom.contract.rentalPrice)}
                </span>
              </div>
              {selectedRoom.services.map((service) => (
                <div
                  key={service.id}
                  className="flex justify-between items-center p-2 border-b border-gray-50 last:border-0 text-sm"
                >
                  <span className="text-gray-600">{service.name}</span>
                  <span className="text-gray-800 font-medium">
                    {formatCurrency(service.price)}{" "}
                    <span className="text-gray-400 text-xs font-normal">
                      /{service.unit}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-pink-500" />
                Cư dân
              </h2>
              <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                {roommates.length}
              </span>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
              {sortedRoommates.map((mate) => (
                <div
                  key={mate.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition border border-transparent hover:border-gray-100"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                        mate.isMain
                          ? "bg-orange-100 text-orange-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {mate.name}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {mate.name}
                      </p>
                      <p className="text-xs text-gray-400">{mate.phone}</p>
                    </div>
                  </div>
                  {mate.isMain === 1 && (
                    <span className="text-[10px] bg-orange-50 text-orange-600 border border-orange-100 px-2 py-0.5 rounded font-bold">
                      Chủ hộ
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-red-50 to-white">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-red-100 text-red-500 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Tổng dư nợ</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Số tiền cần thanh toán ngay
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-red-600">
                {formatCurrency(totalDebt)}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-h-[400px]">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Lịch sử & Hóa đơn
            </h2>

            <div className="space-y-4">
              {billList.length > 0 ? (
                billList.map((bill) => {
                  const statusStyle = getStatusColor(bill.status);
                  const isPaid = bill.status === "paid";

                  return (
                    <div
                      key={bill.id}
                      className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50 hover:border-green-200 hover:shadow-md transition gap-4 group"
                    >
                      {/* Thông tin trái */}
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-xl border ${statusStyle} bg-opacity-20`}
                        >
                          {isPaid ? (
                            <CheckCircle className="w-6 h-6" />
                          ) : (
                            <AlertCircle className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-base group-hover:text-green-700 transition">
                            Hóa đơn T{bill.month}/{bill.year}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded border border-gray-200">
                              Hạn: {formatDate(bill.dueDate)}
                            </span>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded border ${statusStyle}`}
                            >
                              {getStatusText(bill.status)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-200">
                        <span className="font-bold text-gray-800 text-lg">
                          {formatCurrency(bill.totalAmount)}
                        </span>

                        {!isPaid ? (
                          <button
                            onClick={() => navigate(`/bill/${bill.id}`)}
                            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-md hover:shadow-lg flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" /> Thanh toán
                          </button>
                        ) : (
                          <button className="text-gray-400 bg-gray-100 px-4 py-2 rounded-xl text-sm font-medium cursor-default">
                            Đã xong
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                  <FileText className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 font-medium">
                    Chưa có hóa đơn nào.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8 pb-4">
        {user?.roles?.some(
          (role) => role.name === "landlord" || role.name === "admin"
        ) ? (
          <button
            onClick={() => navigate("/admin/apartments")}
            className="flex items-center gap-2 text-green-600 bg-green-50 px-6 py-3 rounded-full font-bold hover:bg-green-100 transition"
          >
            <Repeat className="w-5 h-5" /> Quay lại trang Quản lý
          </button>
        ) : (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-400 hover:text-red-600 font-medium transition px-4 py-2 hover:bg-red-50 rounded-lg"
          >
            <LogOut className="w-4 h-4" /> Đăng xuất tài khoản
          </button>
        )}
      </div>
    </>
  );
};

export default ResidentDashboardTab;
