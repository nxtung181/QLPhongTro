import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { resolveConfirm } from "../../features/ui/uiSlice";

const ConfirmModal: React.FC = () => {
  const { visible, message } = useAppSelector((state) => state.ui.confirm);
  const dispatch = useAppDispatch();

  const handleConfirm = () => {
    dispatch(resolveConfirm(true));
  };

  const handleCancel = () => {
    dispatch(resolveConfirm(false));
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6 w-[90%] max-w-sm text-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Xác nhận hành động
            </h3>
            <p className="text-gray-600 mb-6">{message}</p>

            <div className="flex justify-center gap-4">
              <button
                onClick={handleConfirm}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Xác nhận
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
              >
                Hủy
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
