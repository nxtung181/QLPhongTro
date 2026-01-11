import React, { useState, useEffect, useRef } from "react";
import {
  Bell,
  Clock,
  MessageSquareWarning,
  Plus,
  CheckCheck,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import axiosClient from "../../config/axiosClient";
import { useSocket } from "../../context/SocketContext";
import { useAppSelector } from "../../hooks/hooks";

import CreateNotificationModal from "../common/CreateNotificationModal";
import NotificationDetailModal, {
  type IssueNotification,
} from "../common/NotificationDetailModal";
import type { User } from "../../features/user/User";

interface NotificationDropdownProps {
  user: User | null;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  user,
}) => {
  const { socket } = useSocket();
  const { selectedApartmentId } = useAppSelector((state) => state.apartment);

  const [isOpen, setIsOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false); // State mở modal chi tiết

  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<IssueNotification[]>([]);
  const [selectedNotification, setSelectedNotification] =
    useState<IssueNotification | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchUnreadCount = async () => {
    try {
      const res = await axiosClient.get("/notifications/unread-count");

      const count = Number(res.data.noticationUnRead);
      setUnreadCount(count || 0);
    } catch (error) {
      console.error("Lỗi lấy số lượng chưa đọc:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axiosClient.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Lỗi đánh dấu đã đọc tất cả:", error);
    }
  };

  const handleNotificationClick = async (notification: IssueNotification) => {
    setSelectedNotification(notification);
    setIsDetailModalOpen(true);
    setIsOpen(false);

    if (!notification.isRead) {
      try {
        await axiosClient.put(`/notifications/${notification.id}/read`);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Lỗi đánh dấu đã đọc:", error);
      }
    }
  };

  useEffect(() => {
    if (!socket) return;
    socket.on("notification", (data: IssueNotification) => {
      setUnreadCount((prev) => prev + 1);
      setNotifications((prev) => [data, ...prev]);
    });
    return () => {
      socket.off("notification");
    };
  }, [socket]);

  const handleToggle = async () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      try {
        const res = await axiosClient.get("/notifications");
        const rawData = res.data ?? [];
        const notifications: IssueNotification[] = rawData.map(
          (item: any): IssueNotification => ({
            id: item.id,
            title: item.notification?.title,
            content: item.notification?.content,
            isRead: item.isRead,
            createdAt: item.notification?.createdAt ?? item.createdAt,
            type: item.notification?.type,
            url: item.notification?.url,
          })
        );
        setNotifications(notifications);
      } catch (error) {
        console.error(error);
      }
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCreateModal = () => {
    if (!selectedApartmentId) {
      alert("Vui lòng chọn một tòa nhà để gửi thông báo!");
      return;
    }
    setIsOpen(false);
    setIsCreateModalOpen(true);
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        {/* Chuông thông báo */}
        <button
          onClick={handleToggle}
          className="relative p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-600 hover:text-green-600 focus:outline-none"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white animate-bounce">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-1 w-80 md:w-100 bg-white rounded-xl shadow-2xl border border-gray-300 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 origin-top-right">
            <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-gray-50/80 backdrop-blur-sm">
              <h3 className="font-bold text-gray-800 ml-1">Thông báo</h3>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    title="Đánh dấu tất cả là đã đọc"
                    className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}

                {user?.roles?.some((role) => role.name === "landlord") && (
                  <button
                    onClick={handleOpenCreateModal}
                    title="Gửi thông báo cho cư dân"
                    className="p-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm flex items-center gap-1 text-xs font-bold"
                  >
                    <Plus className="w-3 h-3" /> Gửi tin
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                  <Bell className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-sm">Bạn không có thông báo nào</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer flex gap-3 transition-colors ${
                      !item.isRead ? "bg-green-50/40 hover:bg-green-50/60" : ""
                    }`}
                  >
                    <div
                      className={`mt-1 p-2 rounded-full h-fit ${!item.isRead
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-400"
                        }`}
                    >
                      <MessageSquareWarning className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <p
                          className={`text-sm ${!item.isRead
                            ? "font-bold text-gray-900"
                            : "font-medium text-gray-700"
                            }`}
                        >
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span className="w-2 h-2 bg-green-600 rounded-full mt-1.5 shrink-0 animate-pulse"></span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-1.5">
                        {item.content}
                      </p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(item.createdAt), {
                          addSuffix: true,
                          locale: vi,
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateNotificationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        apartmentId={selectedApartmentId || null}
      />


      <NotificationDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        notification={selectedNotification}
      />
    </>
  );
};

export default NotificationDropdown;
