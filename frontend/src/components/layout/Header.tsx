import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building,
  ChevronDown,
  LogOut,
  Repeat,
  Settings,
  Menu,
} from "lucide-react";
import { useAppDispatch } from "../../hooks/hooks";
import { useToast } from "../../hooks/useToast";
import type { Apartment } from "../../features/apartment/Apartment";
import type { User } from "../../features/user/User";
import { logoutUser } from "../../features/user/userSlice";
import { selectApartment } from "../../features/apartment/apartmentSlice";
import NotificationDropdown from "./NotificationDropdown";

interface HeaderProps {
  user: User | null;
  selectedApartment: Apartment | undefined;
  isHide: boolean;
  apartments: Apartment[];
  onToggleSidebar?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  user,
  selectedApartment,
  apartments,
  isHide,
  onToggleSidebar,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isApartmentMenuOpen, setIsApartmentMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);

  const canSwitchMode = user?.roles?.some(
    (role) => role.name === "landlord" || role.name === "admin"
  );

  const handleSelectApartment = (apartment: Apartment) => {
    dispatch(selectApartment(apartment.id));
    toast.show(`Đã chuyển sang quản lý: ${apartment.name}`, "success");
    localStorage.setItem("selectedApartmentId", `${apartment.id}`);
    setIsApartmentMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  const handleSwitchToPortal = () => {
    navigate("/tenant/homepage");
    setIsUserMenuOpen(false);
  };

  const handleNavigateSettings = () => {
    navigate("/admin/settings");
    setIsUserMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

useEffect(() => {
    if (apartments && apartments.length > 0) {
      
      if (!selectedApartment) {
        dispatch(selectApartment(apartments[0].id));
        return;
      }

      const isValid = apartments.some(apt => apt.id === selectedApartment.id);

      if (!isValid) {
        console.warn(`ID ${selectedApartment.id} không hợp lệ với User này. Đang reset...`);
        dispatch(selectApartment(apartments[0].id));
      }
    }
  }, [apartments, selectedApartment, dispatch]);

  return (
    <>
      <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        {isHide && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-6 w-6 text-gray-700" />
          </button>
        )}
        <div className="relative">
          <button
            onClick={() => setIsApartmentMenuOpen(!isApartmentMenuOpen)}
            className="flex items-center p-1.5 pr-3 -ml-2 rounded-xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200 group"
          >
            <div className="p-2 bg-green-50 rounded-lg text-green-600 group-hover:bg-green-100 transition-colors">
              <Building size={20} />
            </div>
            <div className="ml-3 text-left">
              <h2 className="text-sm font-bold text-gray-800 truncate max-w-[180px] md:max-w-[250px]">
                {selectedApartment?.name || "Chọn nhà trọ"}
              </h2>
              <p className="text-[11px] text-gray-500 truncate max-w-[180px] md:max-w-[250px]">
                {selectedApartment?.address ||
                  "Vui lòng chọn toà nhà để quản lý"}
              </p>
            </div>
            <ChevronDown
              size={16}
              className={`ml-3 text-gray-400 transition-transform duration-200 ${
                isApartmentMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isApartmentMenuOpen && (
            <div className="absolute left-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 max-h-[70vh] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Danh sách toà nhà ({apartments.length})
              </div>
              {apartments.map((apartment) => (
                <button
                  key={apartment.id}
                  onClick={() => handleSelectApartment(apartment)}
                  className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors flex items-start gap-3
                  ${
                    apartment.id === selectedApartment?.id
                      ? "bg-green-50/50"
                      : ""
                  }`}
                >
                  <div
                    className={`mt-0.5 w-2 h-2 rounded-full ${
                      apartment.id === selectedApartment?.id
                        ? "bg-green-600"
                        : "bg-gray-300"
                    }`}
                  ></div>
                  <div>
                    <p
                      className={`font-medium ${
                        apartment.id === selectedApartment?.id
                          ? "text-green-700"
                          : "text-gray-700"
                      }`}
                    >
                      {apartment.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate max-w-[220px]">
                      {apartment.address}
                    </p>
                  </div>
                </button>
              ))}
              {apartments.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-gray-500">
                  Chưa có toà nhà nào.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side */}

        <div className="flex items-center gap-4">
          <NotificationDropdown user={user} />
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-3 p-1.5 rounded-full hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
            >
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-700 leading-none">
                  {user?.name || "Admin"}
                </p>
                <p className="text-[11px] text-gray-500 mt-1 leading-none">
                  {canSwitchMode ? "Chủ trọ" : "Quản lý"}
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-green-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-white">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <ChevronDown
                size={16}
                className={`text-gray-400 hidden md:block transition-transform duration-200 ${
                  isUserMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown User Menu Cải tiến */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                {/* Header của Menu */}
                <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
                  <p className="text-sm font-bold text-gray-800">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email}
                  </p>
                </div>

                <div className="p-2 space-y-1">
                  {/* Mục Cài đặt */}
                  <button
                    onClick={handleNavigateSettings}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Settings size={18} className="text-gray-500" />
                    Cài đặt hệ thống
                  </button>
                </div>

                {/* Footer: Đăng xuất */}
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

export default Header;
