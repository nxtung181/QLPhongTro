import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  AlertCircle,
  Info,
  X,
  MessageSquareWarning,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { hideToast } from "../../features/ui/uiSlice";

const Toast: React.FC = () => {
  const { visible, message, type } = useAppSelector((state) => state.ui.toast);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => dispatch(hideToast()), 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, dispatch]);

  const toastConfig = {
    success: {
      icon: <CheckCircle className="w-6 h-6" strokeWidth={2} />,
      bgIcon: "bg-green-50 text-green-600",
      title: "Thành công",
    },
    error: {
      icon: <AlertCircle className="w-6 h-6" strokeWidth={2} />,
      bgIcon: "bg-red-50 text-red-600",
      title: "Đã có lỗi",
    },
    info: {
      icon: <Info className="w-6 h-6" strokeWidth={2} />,
      bgIcon: "bg-blue-50 text-blue-600",
      title: "Thông báo",
    },
    warning: {
      icon: <MessageSquareWarning className="w-6 h-6" strokeWidth={2} />,
      bgIcon: "bg-yellow-50 text-yellow-600",
      title: "Cảnh báo",
    },
  };

  const currentConfig =
    toastConfig[type as keyof typeof toastConfig] || toastConfig.info;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          layout
          initial={{ opacity: 0, y: -20, x: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
          exit={{
            opacity: 0,
            y: -20,
            scale: 0.95,
            transition: { duration: 0.2 },
          }}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed top-6 right-6 z-[9999] flex w-full max-w-sm items-start gap-4 rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100/50 backdrop-blur-sm"
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${currentConfig.bgIcon}`}
          >
            {currentConfig.icon}
          </div>

          <div className="flex-1 pt-0.5 pr-7">
            <h3 className="text-[15px] font-semibold text-gray-900 leading-tight">
              {currentConfig.title}
            </h3>
            <p className="mt-1 text-[14px] text-gray-500 leading-snug font-medium">
              {message}
            </p>
          </div>

          <button
            onClick={() => dispatch(hideToast())}
            className="absolute top-3 right-3 group p-1.5 rounded-full hover:bg-gray-100/80 transition-all duration-200"
          >
            <X
              className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors"
              strokeWidth={1.5}
            />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
