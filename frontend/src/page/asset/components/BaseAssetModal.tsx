import React, { useState, useEffect } from "react";
import { X, Save, Loader2, Layers } from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import {
  apiCreateBaseAsset,
  apiUpdateBaseAsset,
} from "../../../features/asset/assetApi";
import type { BaseAsset } from "../../../features/asset/Asset";
import ModalInput from "../../../components/common/ModalInput";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  apartmentId: number;
  editingAsset?: BaseAsset | null;
}

const BaseAssetModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSuccess,
  apartmentId,
  editingAsset,
}) => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ name?: string }>({});

  useEffect(() => {
    if (isOpen) {
      if (editingAsset) {
        setName(editingAsset.name);
        setDescription(editingAsset.description || "");
      } else {
        setName("");
        setDescription("");
      }
      setErrors({});
    }
  }, [isOpen, editingAsset]);

  const validate = () => {
    const newErrors: { name?: string } = {};
    if (!name.trim()) newErrors.name = "Tên tài sản không được để trống.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (editingAsset) {
        await apiUpdateBaseAsset(editingAsset.id, { name, description });
        toast.show(`Cập nhật ${name} thành công`, "success");
      } else {
        await apiCreateBaseAsset({ name, description, apartmentId });
        toast.show(`Thêm mới ${name} thành công`, "success");
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.log(error);
      toast.show("Có lỗi xảy ra, vui lòng thử lại", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 animate-fadeIn">
      {/* Modal Container: Đồng bộ kích thước và style */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl transform transition-all duration-300 animate-scale p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-5">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            <Layers className="h-6 w-6 text-green-600" />
            {editingAsset ? "Cập nhật danh mục" : "Thêm danh mục tài sản"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-100 rounded-full"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <ModalInput
            label="Tên tài sản"
            name="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors({});
            }}
            placeholder="Tủ lạnh, Máy giặt..."
            error={errors.name}
            autoFocus
            required
          />

          <ModalInput
            label="Mô tả (Tuỳ chọn)"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Hãng sản xuất, đời máy..."
            type="textarea"
            rows={3}
          />

          {/* Footer Actions */}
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
              disabled={loading}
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

export default BaseAssetModal;
