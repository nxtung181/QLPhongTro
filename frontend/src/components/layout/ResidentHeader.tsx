import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Home, ChevronDown, LogOut, Settings, Repeat } from "lucide-react";
import { useAppDispatch } from "../../hooks/hooks";
import { logoutUser } from "../../features/user/userSlice";
import { clearResidentData } from "../../features/resident/residentSlice";
import type { User } from "../../features/user/User";

// Import Modal & Notification
import NotificationDropdown from "../../components/layout/NotificationDropdown"; // Import Component Thông báo

interface Props {
  user: User | null;
}

const ResidentHeader: React.FC<Props> = ({ user }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const canSwitchToAdmin = user?.roles?.some(
    (r) => r.name === "landlord" || r.name === "admin"
  );

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(clearResidentData());
    navigate("/login");
  };

  const handleSwitchToAdmin = () => {
    navigate("/admin/apartments");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="bg-white px-4 md:px-8 h-16 flex justify-between items-center sticky top-0 z-30 shadow-sm border-b border-gray-100">
        {/* LEFT: LOGO */}
        <div
          className="font-bold text-xl text-green-600 flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/portal")}
        >
          <div className="bg-green-50 p-1.5 rounded-lg">
            <Home className="w-5 h-5" />
          </div>
          <span className="hidden sm:inline">MyHome</span>
        </div>

        {/* RIGHT: ACTIONS */}
        <div className="flex items-center gap-3 md:gap-6">
          {/* NOTIFICATION DROPDOWN */}
          <div className="relative">
            <NotificationDropdown user={user} />
          </div>

          <div className="h-6 w-[1px] bg-gray-200 hidden md:block"></div>

          {/* USER MENU */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-3 p-1.5 pr-2 rounded-full hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200 group focus:outline-none"
            >
              {/* Avatar */}
              <div className="w-9 h-9 bg-gradient-to-tr from-green-500 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-white group-hover:ring-green-100 transition-all">
                {user?.name?.charAt(0).toUpperCase()}
              </div>

              {/* Info Text (Desktop) */}
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-700 leading-none">
                  {user?.name}
                </p>
                <p className="text-[10px] text-gray-500 mt-1 font-medium leading-none uppercase tracking-wide">
                  {user?.roles?.some((role) => role.name === "tenant")
                    ? "Cư dân"
                    : "Quản lý"}
                </p>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                  isUserMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* DROPDOWN MENU */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right">
                {/* Header Menu */}
                <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
                  <p className="text-sm font-bold text-gray-800">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email}
                  </p>
                </div>

                {/* Menu Items */}
                <div className="p-2 space-y-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                    <Settings size={18} className="text-gray-500" />
                    Cài đặt
                  </button>

                  {/* Nút Quay lại Admin */}
                  {canSwitchToAdmin && (
                    <>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button
                        onClick={handleSwitchToAdmin}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <Repeat size={18} />
                        Về trang Quản lý
                      </button>
                    </>
                  )}
                </div>

                {/* Footer Logout */}
                <div className="p-2 border-t border-gray-100 bg-gray-50/50">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={18} />
                    Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

export default ResidentHeader;
