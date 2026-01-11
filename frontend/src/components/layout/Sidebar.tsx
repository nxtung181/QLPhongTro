import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../../hooks/hooks";
import { fetchPendingCount } from "../../features/issue/issueSlice";

import {
  Building,
  DoorClosed,
  Users,
  FileText,
  Receipt,
  Cog,
  Pin,
  PinOff,
  Zap,
  Motorbike,
  MessageSquareWarning,
  HandCoins,
  ChartNoAxesCombined,
  BedSingle,
} from "lucide-react";

const Sidebar: React.FC<{ isHide: boolean }> = ({ isHide }) => {
  const dispatch = useAppDispatch();
  const { selectedApartmentId } = useAppSelector((state) => state.apartment);
  const { pendingCount } = useAppSelector((state) => state.issue);

  const [isPinnedOpen, setIsPinnedOpen] = useState(() => {
    const saved = localStorage.getItem("sidebar_pinned");
    return saved !== null ? JSON.parse(saved) : !isHide;
  });

  const [isHoverOpen, setIsHoverOpen] = useState(false);
  const isSidebarOpen = isPinnedOpen || isHoverOpen;

  useEffect(() => {
    localStorage.setItem("sidebar_pinned", JSON.stringify(isPinnedOpen));
  }, [isPinnedOpen]);

  useEffect(() => {
    if (selectedApartmentId) {
      dispatch(fetchPendingCount(selectedApartmentId));
    }
    const interval = setInterval(() => {
      if (selectedApartmentId) dispatch(fetchPendingCount(selectedApartmentId));
    }, 60000);
    return () => clearInterval(interval);
  }, [selectedApartmentId, dispatch]);

  const navItems = [
    { name: "Quản lý nhà trọ", icon: <Building />, path: "/admin/apartments" },
    { name: "Quản lý phòng", icon: <DoorClosed />, path: "/admin/rooms" },
    { name: "Quản lý tài sản", icon: <BedSingle />, path: "/admin/assets" },

    { name: "Quản lý dịch vụ", icon: <Cog />, path: "/admin/services" },
    { name: "Quản lý hợp đồng", icon: <FileText />, path: "/admin/contracts" },
    { name: "Quản lý người thuê", icon: <Users />, path: "/admin/tenants" },
    { name: "Quản lý dịch vụ ghi số", icon: <Zap />, path: "/admin/utility" },
    { name: "Hóa đơn", icon: <Receipt />, path: "/admin/bills" },
    {
      name: "Phản hồi & Sự cố",
      icon: <MessageSquareWarning />,
      path: "/admin/issues",
      badge: pendingCount,
    },
    { name: "Phương tiện", icon: <Motorbike />, path: "/admin/vehicles" },
    { name: "Thu chi", icon: <HandCoins />, path: "/admin/money" },
    {
      name: "Thống kê",
      icon: <ChartNoAxesCombined />,
      path: "/admin/statistics",
    },
  ];

  return (
    <aside
      className={`
        fixed md:static top-0 left-0 h-full bg-white z-40 border-r border-gray-200
        transform transition-transform duration-300 shadow-sm
        ${isHide ? "-translate-x-full md:translate-x-0" : "translate-x-0"}
      `}
    >
      <nav
        className={`flex flex-col ${
          isSidebarOpen ? "w-64" : "w-20"
        } bg-white transition-all duration-300 overflow-x-hidden h-full`}
        onMouseEnter={() => setIsHoverOpen(true)}
        onMouseLeave={() => setIsHoverOpen(false)}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          {isSidebarOpen && (
            <span className="text-xl font-bold text-green-600 truncate">
              Quản lý
            </span>
          )}
          <button
            onClick={() => setIsPinnedOpen(!isPinnedOpen)}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-green-600 transition-colors"
          >
            {isPinnedOpen ? (
              <Pin className="h-5 w-5" />
            ) : (
              <PinOff className="h-5 w-5" />
            )}
          </button>
        </div>

        <ul className="flex-1 py-4 space-y-1 px-3 overflow-y-auto">
          {navItems.map((item) => (
            <li key={item.name}>
              <NavLink
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center p-2 rounded-lg transition-all whitespace-nowrap relative group ${
                    isActive
                      ? "bg-green-50 text-green-700 font-medium"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  } ${!isSidebarOpen ? "justify-center" : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`relative ${
                        isActive
                          ? "text-green-600"
                          : "text-gray-500 group-hover:text-gray-700"
                      }`}
                    >
                      {item.icon}

                      {!isSidebarOpen && (item.badge || 0) > 0 && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                      )}
                    </span>

                    {isSidebarOpen && (
                      <div className="ml-4 flex-1 flex justify-between items-center">
                        <span className="text-sm truncate">{item.name}</span>

                        {(item.badge || 0) > 0 && (
                          <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                            {item.badge && item.badge > 99 ? "99+" : item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
