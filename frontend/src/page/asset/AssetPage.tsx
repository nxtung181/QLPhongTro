import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash,
  Search,
  Box,
  List,
  Table,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Layers,
} from "lucide-react";

import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";

import {
  apiFetchBaseAssets,
  apiDeleteBaseAsset,
  apiFetchRoomAssetSummary,
} from "../../features/asset/assetApi";
import { fetchRooms } from "../../features/room/roomSlice";

import type { BaseAsset, RoomAssetSummary } from "../../features/asset/Asset";
import type { Room } from "../../features/room/Room";

import PageLayout from "../../components/layout/PageLayout";
import ActionMenu, {
  type ActionMenuItem,
} from "../../components/common/ActionMenu";
import PageToolbar from "../../components/layout/PageToolBar";
import BaseAssetModal from "./components/BaseAssetModal";
import AssetManagementModal from "../asset/components/AssetManagementModal";

type AssetPageTab = "manage" | "assign";

const AssetPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<AssetPageTab>("assign");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  const [baseAssets, setBaseAssets] = useState<BaseAsset[]>([]);
  const [isBaseAssetModalOpen, setIsBaseAssetModalOpen] = useState(false);
  const [currentBaseAsset, setCurrentBaseAsset] = useState<BaseAsset | null>(
    null
  );

  const [roomAssetSummaries, setRoomAssetSummaries] = useState<
    RoomAssetSummary[]
  >([]);

  const [selectedRoomForAsset, setSelectedRoomForAsset] = useState<Room | null>(
    null
  );
  const [expandedFloors, setExpandedFloors] = useState<Record<number, boolean>>(
    {}
  );

  const userState = useAppSelector((state) => state.user);
  const { apartments, selectedApartmentId } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms } = useAppSelector((state) => state.room);

  const selectedApartment = apartments.find(
    (b) => b.id === selectedApartmentId
  );

  const handleFetchData = async () => {
    if (!selectedApartmentId) return;

    dispatch(fetchRooms(selectedApartmentId));

    setLoading(true);
    try {
      const baseData = await apiFetchBaseAssets(selectedApartmentId);
      setBaseAssets(baseData || []);
      const summaryData = await apiFetchRoomAssetSummary(selectedApartmentId);
      setRoomAssetSummaries(summaryData || []);
    } catch (error) {
      console.error(error);
      toast.show("Lỗi tải dữ liệu tài sản", "error");
      setBaseAssets([]);
      setRoomAssetSummaries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchData();
  }, [selectedApartmentId]);

  const filteredBaseAssets = useMemo(() => {
    const safeAssets = baseAssets || [];
    const term = searchTerm.toLowerCase();

    if (!term) return safeAssets;

    return safeAssets.filter(
      (a) =>
        a.name.toLowerCase().includes(term) ||
        (a.description && a.description.toLowerCase().includes(term))
    );
  }, [baseAssets, searchTerm]);

  const handleOpenAddBaseAsset = () => {
    setCurrentBaseAsset(null);
    setIsBaseAssetModalOpen(true);
  };

  const handleOpenEditBaseAsset = (asset: BaseAsset) => {
    setCurrentBaseAsset(asset);
    setIsBaseAssetModalOpen(true);
  };

  const handleDeleteBaseAsset = async (asset: BaseAsset) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn xoá danh mục "${asset.name}"? Việc này có thể ảnh hưởng đến các phòng đang sử dụng.`
      )
    ) {
      try {
        await apiDeleteBaseAsset(asset.id);
        toast.show(`Đã xoá ${asset.name}`, "success");
        handleFetchData();
      } catch (error) {
        toast.show("Lỗi khi xoá tài sản (có thể đang được sử dụng)", "error");
      }
    }
  };

  const getBaseAssetActions = (asset: BaseAsset): ActionMenuItem[] => [
    {
      label: "Sửa",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => handleOpenEditBaseAsset(asset),
    },
    {
      label: "Xóa",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleDeleteBaseAsset(asset),
      className: "text-red-600",
    },
  ];

  const groupedRooms = useMemo(() => {
    const groups: Record<number, Room[]> = {};
    (rooms || []).forEach((r) => {
      const floor = r.floor || 0;
      if (!groups[floor]) groups[floor] = [];
      groups[floor].push(r);
    });
    Object.keys(groups).forEach((f) => {
      groups[Number(f)].sort((a, b) => a.name.localeCompare(b.name));
    });
    return groups;
  }, [rooms]);

  const sortedFloors = Object.keys(groupedRooms)
    .map(Number)
    .sort((a, b) => a - b);

  useEffect(() => {
    if (sortedFloors.length > 0 && Object.keys(expandedFloors).length === 0) {
      const initial: Record<number, boolean> = {};
      sortedFloors.forEach((f) => (initial[f] = true));
      setExpandedFloors(initial);
    }
  }, [sortedFloors.length]);

  const toggleFloor = (f: number) =>
    setExpandedFloors((prev) => ({ ...prev, [f]: !prev[f] }));


  const renderManageTab = () => (
    <>
      <PageToolbar>
        <div className="w-full">
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm tên tài sản..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 outline-none shadow-md"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>
        <div className="flex-shrink-0 flex gap-2">
          <button
            onClick={handleOpenAddBaseAsset}
            className="flex items-center bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 hover:scale-95 transition "
            disabled={!selectedApartmentId}
          >
            <Plus className="h-5 w-5 mr-2" /> Thêm danh mục
          </button>
        </div>
      </PageToolbar>

      <div className="bg-white rounded-lg shadow overflow-hidden mt-4">
        <table className="min-w-full text-sm border-collapse">
          <thead className="bg-gray-100 text-gray-700 font-semibold uppercase text-xs">
            <tr>
              <th className="px-4 py-3 border-b w-16 text-center">STT</th>
              <th className="px-4 py-3 border-b text-left">Tên tài sản</th>
              <th className="px-4 py-3 border-b text-left">Mô tả</th>
              <th className="px-4 py-3 border-b text-left w-48">Ngày tạo</th>
              <th className="px-4 py-3 border-b text-center w-24">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  Đang tải...
                </td>
              </tr>
            ) : !filteredBaseAssets || filteredBaseAssets.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  Chưa có danh mục tài sản nào.
                </td>
              </tr>
            ) : (
              filteredBaseAssets.map((asset, index) => (
                <tr key={asset.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-center text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {asset.name}
                  </td>
                  <td className="px-4 py-3 text-gray-500 italic">
                    {asset.description || "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {new Date(asset.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ActionMenu actions={getBaseAssetActions(asset)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );

  const renderAssignTab = () => (
    <div className="space-y-6">
      {(!rooms || rooms.length === 0) && (
        <div className="text-center p-10 bg-white rounded-lg shadow text-gray-500">
          Chưa có phòng nào. Vui lòng tạo phòng trước.
        </div>
      )}

      {sortedFloors.map((floor) => (
        <div
          key={floor}
          className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden"
        >
          <div
            className="bg-green-50 px-4 py-3 border-b border-green-100 flex items-center justify-between cursor-pointer hover:bg-green-100 transition select-none"
            onClick={() => toggleFloor(floor)}
          >
            <h3 className="font-bold text-green-800 flex items-center gap-2">
              {expandedFloors[floor] ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
              Tầng {floor === 0 ? "Chưa xác định" : floor}
              <span className="text-xs bg-white text-green-600 px-2 py-0.5 rounded-full border border-green-200">
                {groupedRooms[floor].length} phòng
              </span>
            </h3>
          </div>

          {expandedFloors[floor] && (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs font-semibold uppercase">
                  <tr>
                    <th className="px-4 py-3 border-b text-left w-[120px]">
                      Tên phòng
                    </th>
                    <th className="px-4 py-3 border-b text-left w-[230px]">
                      Người thuê
                    </th>
                    <th className="px-4 py-3 border-b text-left">
                      Tài sản trong phòng
                    </th>
                    <th className="px-4 py-3 border-b text-center w-[150px]">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {groupedRooms[floor].map((room) => {
                    const roomAssetsData = roomAssetSummaries.find(
                      (summary) => summary.roomId === room.id
                    );
                    const hasAssets =
                      roomAssetsData && roomAssetsData.roomAssets.length > 0;

                    return (
                      <tr
                        key={room.id}
                        className="hover:bg-blue-50/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-bold text-gray-700 align-top">
                          {room.name}
                        </td>
                        <td className="px-4 py-3 text-gray-600 align-top">
                          {room.tenant ? (
                            <span className="font-medium text-blue-700 truncate">
                              {room.tenant}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Trống</span>
                          )}
                        </td>

                        {/* Render List Assets */}
                        <td className="px-4 py-3 align-top">
                          {hasAssets ? (
                            <div className="flex flex-wrap gap-2">
                              {roomAssetsData.roomAssets.map((asset) => (
                                <div
                                  key={asset.roomAssetId}
                                  className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md border border-gray-200 text-xs text-gray-700"
                                >
                                  <Layers
                                    size={12}
                                    className="text-green-600"
                                  />
                                  <span className="font-medium">
                                    {asset.name}
                                  </span>
                                  <span className="text-gray-500 ml-0.5 bg-white px-1 rounded-sm border">
                                    x{asset.quantity}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs italic">
                              Chưa có tài sản
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center align-top">
                          <button
                            onClick={() => setSelectedRoomForAsset(room)}
                            className="flex items-center justify-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 transition text-xs font-bold mx-auto"
                          >
                            <Box size={14} /> Quản lý
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <PageLayout
      user={userState.user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý Tài sản"
      pageIcon={Box}
      apartmentName={selectedApartment?.name}
      loadingStatus={loading ? "loading" : "succeeded"}
      onRetry={handleFetchData}
    >
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("assign")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              activeTab === "assign"
                ? "border-green-500 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <Table className="w-4 h-4" /> Tài sản theo phòng
          </button>
          <button
            onClick={() => setActiveTab("manage")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              activeTab === "manage"
                ? "border-green-500 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <List className="w-4 h-4" /> Danh mục Tài sản (Base)
          </button>
        </nav>
      </div>

      {activeTab === "assign" ? renderAssignTab() : renderManageTab()}

      {/* MODAL QUẢN LÝ BASE ASSET */}
      {selectedApartmentId && (
        <BaseAssetModal
          isOpen={isBaseAssetModalOpen}
          onClose={() => setIsBaseAssetModalOpen(false)}
          onSuccess={handleFetchData}
          apartmentId={selectedApartmentId}
          editingAsset={currentBaseAsset}
        />
      )}

      {/* MODAL QUẢN LÝ TÀI SẢN PHÒNG */}
      {selectedRoomForAsset && selectedApartmentId && (
        <AssetManagementModal
          isOpen={!!selectedRoomForAsset}
          onClose={() => {
            setSelectedRoomForAsset(null);
            handleFetchData();
          }}
          roomId={selectedRoomForAsset.id}
          roomName={selectedRoomForAsset.name}
          apartmentId={selectedApartmentId}
        />
      )}
    </PageLayout>
  );
};

export default AssetPage;
