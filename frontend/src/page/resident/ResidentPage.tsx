import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
  Activity,
  ChevronDown,
  Home,
  MapPin,
  MessageSquare,
} from "lucide-react";

import type { ResidentRoom } from "../../features/resident/Resident";

import {
  clearResidentData,
  fetchMyRooms,
  fetchRoomDetails,
  selectRoom,
} from "../../features/resident/residentSlice";
import { logoutUser } from "../../features/user/userSlice";

import ResidentHeader from "../../components/layout/ResidentHeader";
import ResidentDashboardTab from "./tabs/ResidentDashboardTab";
import ResidentRequestTab from "./tabs/ResidentRequestTab";
import ResidentUtilityTab from "./tabs/ResidentUtilityTab";

const ResidentPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { user } = useAppSelector((state) => state.user);
  const { rooms, selectedRoom, roommates, bills, loadingStatus } =
    useAppSelector((state) => state.resident);

  const [isRoomMenuOpen, setIsRoomMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "utility" | "request"
  >("dashboard");

  useEffect(() => {
    dispatch(fetchMyRooms());
  }, [dispatch]);

  useEffect(() => {
    if (selectedRoom) {
      const today = new Date();
      dispatch(
        fetchRoomDetails({
          contractId: selectedRoom.contract.id,
          month: today.getMonth() + 1,
          year: today.getFullYear(),
          userId: user?.id,
        })
      );
    }
  }, [dispatch, selectedRoom]);

  const handleSwitchRoom = (room: ResidentRoom) => {
    dispatch(selectRoom(room));
    setIsRoomMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(clearResidentData());
    navigate("/login");
  };
  if (loadingStatus === "loading" && rooms.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-gray-500 font-medium">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (!selectedRoom)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6 text-center">
        <Home className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Chưa có thông tin thuê
        </h2>
        <p className="text-gray-500 mb-6">
          Tài khoản này hiện không thuê phòng nào.
        </p>
        <button
          onClick={handleLogout}
          className="text-red-500 font-medium hover:underline"
        >
          Đăng xuất
        </button>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans relative">
      {/* Header */}
      <ResidentHeader user={user} />

      {/* Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex space-x-1 bg-white p-1 rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap
                   ${
                     activeTab === "dashboard"
                       ? "bg-blue-50 text-blue-700 shadow-sm"
                       : "text-gray-600 hover:bg-gray-50"
                   }`}
          >
            <Home className="w-4 h-4" /> Tổng quan
          </button>
          <button
            onClick={() => setActiveTab("utility")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap
                   ${
                     activeTab === "utility"
                       ? "bg-yellow-50 text-yellow-700 shadow-sm"
                       : "text-gray-600 hover:bg-gray-50"
                   }`}
          >
            <Activity className="w-4 h-4" /> Điện nước
          </button>
          <button
            onClick={() => setActiveTab("request")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap
                   ${
                     activeTab === "request"
                       ? "bg-purple-50 text-purple-700 shadow-sm"
                       : "text-gray-600 hover:bg-gray-50"
                   }`}
          >
            <MessageSquare className="w-4 h-4" /> Phản ánh
          </button>
        </div>
        {/* Top Banner */}
        <div className="bg-green-600 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-visible">
          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Xin chào, {user?.name}!
          </h1>

          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Địa chỉ tĩnh */}
            <div className="flex items-center gap-2 opacity-90 text-sm md:text-base">
              <MapPin className="w-5 h-5" />
              <span>{selectedRoom.apartmentAddress}</span>
            </div>

            <div className="hidden md:block w-[1px] h-5 bg-blue-400"></div>

            {/* Dropdown Chọn Phòng */}
            <div className="relative">
              <button
                onClick={() => setIsRoomMenuOpen(!isRoomMenuOpen)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg transition text-white font-medium border border-white/20"
              >
                <Home className="w-5 h-5" />
                {selectedRoom.apartmentName} - {selectedRoom.name}
                {rooms.length > 1 && <ChevronDown className="w-4 h-4 ml-1" />}
              </button>

              {/* Menu Dropdown */}
              {isRoomMenuOpen && rooms.length > 1 && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white shadow-xl rounded-xl text-gray-800 overflow-hidden z-50 animate-in fade-in zoom-in-95 origin-top-left">
                  <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Chọn phòng khác
                  </div>
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleSwitchRoom(r)}
                      className={`w-full text-left px-4 py-3 hover:bg-green-50 border-b border-gray-50 last:border-0 text-sm flex flex-col ${
                        r.id === selectedRoom.id ? "bg-green-50" : ""
                      }`}
                    >
                      <span
                        className={`font-bold ${
                          r.id === selectedRoom.id
                            ? "text-green-600"
                            : "text-gray-800"
                        }`}
                      >
                        {r.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {r.apartmentName}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {activeTab === "dashboard" && (
            <ResidentDashboardTab
              selectedRoom={selectedRoom}
              roommates={roommates}
              bills={bills}
              handleLogout={handleLogout}
              user={user}
            />
          )}

          {activeTab === "utility" && (
            <ResidentUtilityTab contractId={selectedRoom.contract.id} />
          )}

          {activeTab === "request" && (
            <ResidentRequestTab
              apartmentId={selectedRoom.apartmentId}
              contractId={selectedRoom.contract.id}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default ResidentPage;
