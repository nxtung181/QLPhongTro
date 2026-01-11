import React, { useEffect, useState } from "react";
import { X, Save, Plus, Box, Loader2, Check } from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import {
  apiFetchBaseAssets,
  apiCreateBaseAsset,
  apiUpdateRoomAsset,
  apiAddAssetToRoom,
} from "../../../features/asset/assetApi";
import type { BaseAsset, RoomAsset } from "../../../features/asset/Asset";
import ModalInput from "../../../components/common/ModalInput";

interface Props {
  roomId: number;
  apartmentId: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingAsset?: RoomAsset | null;
}

const RoomAssetModal: React.FC<Props> = ({
  roomId,
  apartmentId,
  isOpen,
  onClose,
  onSuccess,
  editingAsset,
}) => {
  const toast = useToast();
  const [baseAssets, setBaseAssets] = useState<BaseAsset[]>([]);
  const [loading, setLoading] = useState(false);

  const [isCreatingBase, setIsCreatingBase] = useState(false);
  const [isCreatingBaseLoading, setIsCreatingBaseLoading] = useState(false);

  const [selectedAssetId, setSelectedAssetId] = useState<number | "">("");
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  const [newBaseAssetName, setNewBaseAssetName] = useState("");
  const [newBaseAssetDesc, setNewBaseAssetDesc] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchBaseAssets();
      if (editingAsset) {
        setSelectedAssetId(editingAsset.asset.id);
        setQuantity(editingAsset.quantity);
        setNote(editingAsset.note || "");
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingAsset]);

  const resetForm = () => {
    setSelectedAssetId("");
    setQuantity(1);
    setNote("");
    setIsCreatingBase(false);
    setNewBaseAssetName("");
    setNewBaseAssetDesc("");
  };

  const fetchBaseAssets = async () => {
    try {
      const data = await apiFetchBaseAssets(apartmentId);
      setBaseAssets(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateBaseAsset = async () => {
    if (!newBaseAssetName.trim())
      return toast.show("Tên tài sản không được để trống", "error");

    setIsCreatingBaseLoading(true);
    try {
      const newAsset = await apiCreateBaseAsset({
        name: newBaseAssetName,
        description: newBaseAssetDesc,
        apartmentId: apartmentId,
      });
      toast.show("Tạo danh mục tài sản thành công", "success");

      setBaseAssets((prev) => [...prev, newAsset]);
      setSelectedAssetId(newAsset.id);
      setIsCreatingBase(false);
      setNewBaseAssetName("");
      setNewBaseAssetDesc("");
    } catch (error) {
      toast.show("Lỗi tạo danh mục tài sản", "error");
    } finally {
      setIsCreatingBaseLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingAsset) {
        await apiUpdateRoomAsset(editingAsset.id, { quantity, note });
        toast.show("Cập nhật thành công", "success");
      } else {
        if (!selectedAssetId) {
          toast.show("Vui lòng chọn tài sản", "error");
          setLoading(false);
          return;
        }
        await apiAddAssetToRoom(roomId, {
          assetId: Number(selectedAssetId),
          quantity,
          note,
        });
        toast.show("Thêm tài sản vào phòng thành công", "success");
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.show("Có lỗi xảy ra", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl transform transition-all duration-300 animate-scale p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-5">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            <Box className="h-6 w-6 text-green-600" />
            {editingAsset ? "Cập nhật tài sản phòng" : "Thêm tài sản vào phòng"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-100 rounded-full"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* PHẦN CHỌN DANH MỤC TÀI SẢN */}
          {editingAsset ? (
            <ModalInput
              label="Tên tài sản"
              name="assetName"
              value={editingAsset.asset.name}
              readOnly={true}
              className="bg-gray-50"
            />
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên tài sản <span className="text-red-500">*</span>
              </label>

              {!isCreatingBase ? (
                <div className="flex gap-2">
                  <select
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm outline-none bg-white transition-colors"
                    value={selectedAssetId}
                    onChange={(e) => setSelectedAssetId(Number(e.target.value))}
                    autoFocus
                  >
                    <option value="">-- Chọn tài sản --</option>
                    {baseAssets.map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsCreatingBase(true)}
                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 border border-blue-200 transition"
                    title="Tạo mới danh mục"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              ) : (
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3 animate-in slide-in-from-top-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-blue-800 flex items-center gap-1">
                      <Plus size={16} /> Tạo danh mục mới
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCreatingBase(false)}
                      className="text-xs text-red-500 hover:text-red-700 font-medium hover:underline"
                    >
                      Hủy bỏ
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <input
                      placeholder="Tên tài sản (VD: Tủ lạnh)"
                      className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newBaseAssetName}
                      onChange={(e) => setNewBaseAssetName(e.target.value)}
                      autoFocus
                    />
                    <input
                      placeholder="Mô tả (Optional)"
                      className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newBaseAssetDesc}
                      onChange={(e) => setNewBaseAssetDesc(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleCreateBaseAsset}
                    disabled={isCreatingBaseLoading}
                    className="w-full py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                  >
                    {isCreatingBaseLoading ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <Check size={16} />
                    )}
                    Xác nhận tạo
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SỐ LƯỢNG & GHI CHÚ */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <ModalInput
                label="Số lượng"
                name="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={1}
                required
              />
            </div>
            <div className="col-span-2">
              <ModalInput
                label="Ghi chú"
                name="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Cũ, hỏng nhẹ..."
              />
            </div>
          </div>

          {/* FOOTER ACTIONS */}
          <div className="flex justify-end gap-3 pt-4 border-t mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading || (!selectedAssetId && !editingAsset)}
              className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-md flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Lưu lại
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomAssetModal;
