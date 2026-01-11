import { Link, X, Info, Loader2 } from "lucide-react";
import ModalInput from "../../../components/common/ModalInput";
import { useState, useEffect } from "react";

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (email: string) => void;
  isLoading?: boolean;
}

const LinkModal: React.FC<LinkModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}) => {
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      setEmail("");
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setEmail(value);
    if (error) setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!email) {
      setError("Email không được để trống.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Email không đúng định dạng.");
      return;
    }

    onSave(email);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 animate-scale p-6">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Link className="h-5 w-5 text-green-600" />
            Liên kết tài khoản
          </h3>
          <button
            onClick={!isLoading ? onClose : undefined}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X size={20} />
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-5 flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Tác dụng của việc liên kết?</p>
            <p className="leading-relaxed text-blue-700">
              Đồng bộ dữ liệu phòng trọ với tài khoản người dùng (App
              Mobile/Web).
            </p>
            <ul className="list-disc list-inside mt-2 text-xs text-blue-600 space-y-1">
              <li>Người thuê xem được hóa đơn và hợp đồng.</li>
              <li>Nhận thông báo đóng tiền trọ qua ứng dụng.</li>
            </ul>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <ModalInput
            label="Nhập email người thuê"
            name="email"
            value={email}
            error={error}
            onChange={handleChange}
            placeholder="vidu@gmail.com"
            autoFocus
            disabled={isLoading}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-sm hover:shadow-md flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed min-w-[160px] justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <Link size={18} />
                  Xác nhận liên kết
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkModal;
