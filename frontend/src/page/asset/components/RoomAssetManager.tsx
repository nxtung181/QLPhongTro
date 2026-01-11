import React, { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Box, RefreshCw } from "lucide-react";
import {
  apiFetchRoomAssets,
  apiDeleteRoomAsset,
} from "../../../features/asset/assetApi";
import { type RoomAsset } from "../../../features/asset/Asset";
import { useToast } from "../../../hooks/useToast";
import RoomAssetModal from "./RoomAssetModal";
import { useConfirm } from "../../../hooks/useConfirm";

interface Props {
  roomId: number;
  apartmentId: number;
}

const RoomAssetManager: React.FC<Props> = ({ roomId, apartmentId }) => {
  const toast = useToast();
  const confirm = useConfirm();
  const [assets, setAssets] = useState<RoomAsset[]>([]);
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<RoomAsset | null>(null);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const data = await apiFetchRoomAssets(roomId);
      setAssets(data || []);
    } catch (error) {
      console.error(error);
      toast.show("Lỗi tải danh sách tài sản", "error");
      setAssets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roomId) fetchAssets();
  }, [roomId]);

  const handleDelete = async (id: number) => {
    if (await confirm.show("Bạn có chắc muốn xóa tài sản này khỏi phòng?"))
      try {
        await apiDeleteRoomAsset(id);
        toast.show("Đã xóa tài sản", "success");
        fetchAssets();
      } catch (error) {
        toast.show("Lỗi khi xóa", "error");
      }
  };

  const handleEdit = (asset: RoomAsset) => {
    setEditingAsset(asset);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingAsset(null);
    setIsModalOpen(true);
  };

  const safeAssets = assets || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <div className="flex items-center gap-2">
          <Box className="text-green-600" size={20} />
          <h3 className="font-bold text-gray-800">Trang thiết bị phòng</h3>
          <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs font-bold">
            {safeAssets.length}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAssets}
            className="p-2 text-gray-500 hover:bg-white hover:text-green-600 rounded-lg transition"
            title="Tải lại"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition shadow-sm"
          >
            <Plus size={16} /> Thêm tài sản
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-3">Tên tài sản</th>
              <th className="px-6 py-3 text-center">Số lượng</th>
              <th className="px-6 py-3">Ghi chú</th>
              <th className="px-6 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-6 text-gray-400">
                  Đang tải...
                </td>
              </tr>
            ) : safeAssets.length === 0 ? ( 
              <tr>
                <td
                  colSpan={4}
                  className="text-center py-6 text-gray-400 italic"
                >
                  Chưa có thiết bị nào trong phòng này.
                </td>
              </tr>
            ) : (
              safeAssets.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-3 font-medium text-gray-800">
                    {item.asset?.name || "Tài sản không tên"}
                    {item.asset?.description && (
                      <p className="text-[10px] text-gray-400 font-normal">
                        {item.asset.description}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md font-bold">
                      {item.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-500 max-w-xs truncate">
                    {item.note || "--"}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition"
                        title="Sửa"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition"
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <RoomAssetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchAssets}
        roomId={roomId}
        apartmentId={apartmentId}
        editingAsset={editingAsset}
      />
    </div>
  );
};

export default RoomAssetManager;
