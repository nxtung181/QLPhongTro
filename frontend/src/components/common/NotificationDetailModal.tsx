import React from "react";
import { createPortal } from "react-dom";
import {
  X,
  Clock,
  ExternalLink,
  MessageSquareWarning,
  Info,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

export interface IssueNotification {
  id: number;
  title: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  type?: string;
  url?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notification: IssueNotification | null;
}

const NotificationDetailModal: React.FC<Props> = ({
  isOpen,
  onClose,
  notification,
}) => {
  if (!isOpen || !notification) return null;

  const getIcon = (type: string = "general") => {
    switch (type) {
      case "payment":
        return <AlertTriangle className="w-6 h-6 text-yellow-600" />;
      case "contract":
        return <Info className="w-6 h-6 text-blue-600" />;
      case "feedback":
        return <MessageSquareWarning className="w-6 h-6 text-green-600" />;
      default:
        return <CheckCircle className="w-6 h-6 text-green-600" />;
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden transform transition-all scale-100">
        {/* Header */}
        <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800">Chi tiết thông báo</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 rounded-full">
              {getIcon(notification.type)}
            </div>
            <div>
              <span className="text-xs font-bold uppercase text-gray-500 tracking-wide">
                {notification.type || "Thông báo"}
              </span>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDistanceToNow(new Date(notification.createdAt), {
                  addSuffix: true,
                  locale: vi,
                })}
              </p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-3">
            {notification.title}
          </h2>

          <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-100">
            {notification.content}
          </div>

          {notification.url && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <a
                href={notification.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-green-600 hover:underline text-sm font-medium"
              >
                <ExternalLink className="w-4 h-4" />
                Xem liên kết đính kèm
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NotificationDetailModal;
