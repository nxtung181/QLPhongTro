import React, { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
  Plus,
  Pencil,
  Trash,
  Search,
  Funnel,
  Building,
  DoorClosed,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

import {
  fetchRooms,
  addRoom,
  updateRoom,
  deleteRoom,
} from "../../features/room/roomSlice";

import type { Room, NewRoomData } from "../../features/room/Room";

import AddRoomModal from "./components/AddRoomModal";
import EditRoomModal from "./components/EditRoomModal";
import PageLayout from "../../components/layout/PageLayout";

import { formatCurrency } from "../../utils/format";
import { getStatusColor, getStatusVN } from "../../utils/getStatus";
import type { ActionMenuItem } from "../../components/common/ActionMenu";
import ActionMenu from "../../components/common/ActionMenu";
import PageToolbar from "../../components/layout/PageToolBar";
import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";
import RoomStats from "./components/RoomStats";

const ROOM_STATUSES: Room["status"][] = [
  "available",
  "occupied",
  "maintenance",
  "reserved",
];

const RoomPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const toast = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [expandedFloors, setExpandedFloors] = useState<Record<number, boolean>>(
    {}
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<Room["status"] | "Tất cả">(
    "Tất cả"
  );
  const [floorFilter, setFloorFilter] = useState<number | "Tất cả">("Tất cả");

  const userState = useAppSelector((state) => state.user);
  const { apartments, selectedApartmentId } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms, loadingStatus, error } = useAppSelector((state) => state.room);

  const selectedApartment = apartments.find(
    (b) => b.id === selectedApartmentId
  );

  const floors = useMemo(() => {
    const floorSet = new Set(rooms.map((r) => r.floor));
    return Array.from(floorSet).sort((a, b) => a - b);
  }, [rooms]);

  const groupedAndFilteredRooms = useMemo(() => {
    const searchAndStatusFiltered = rooms.filter((room) => {
      if (statusFilter !== "Tất cả" && room.status !== statusFilter) {
        return false;
      }
      const searchTermLower = searchTerm.toLowerCase();
      if (
        searchTerm &&
        !room.name.toLowerCase().includes(searchTermLower) &&
        !(room.tenant && room.tenant.toLowerCase().includes(searchTermLower))
      ) {
        return false;
      }
      return true;
    });

    const groups = searchAndStatusFiltered.reduce((acc, room) => {
      const floor = room.floor;
      if (!acc[floor]) {
        acc[floor] = [];
      }
      acc[floor].push(room);
      return acc;
    }, {} as Record<number, Room[]>);

    return Object.entries(groups)
      .sort(([floorA], [floorB]) => Number(floorA) - Number(floorB))
      .map(([floor, rooms]) => ({
        floor: Number(floor),
        rooms: rooms,
      }));
  }, [rooms, searchTerm, statusFilter]);

  const displayGroups = useMemo(() => {
    if (floorFilter === "Tất cả") {
      return groupedAndFilteredRooms;
    }
    return groupedAndFilteredRooms.filter(
      (group) => group.floor === floorFilter
    );
  }, [groupedAndFilteredRooms, floorFilter]);

  useEffect(() => {
    handleFetchRooms();
  }, [dispatch, selectedApartmentId]);

  const toggleFloor = (f: number) =>
    setExpandedFloors((prev) => ({ ...prev, [f]: !prev[f] }));

  const handleFetchRooms = () => {
    if (selectedApartmentId) {
      dispatch(fetchRooms(selectedApartmentId));
    }
  };

  const handleOpenAddModal = () => setIsAddModalOpen(true);

  const handleOpenEditModal = (room: Room) => {
    setCurrentRoom(room);
    setIsEditModalOpen(true);
  };

  const handleDeleteRoom = async (room: Room) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn xoá phòng ${room.name} ở tầng ${room.floor} không? Như vậy sẽ xoá hết tất cả người trọ ở phòng, xoá các hợp đồng, cùng các dịch vụ liên quan!`
      )
    ) {
      try {
        await dispatch(deleteRoom(room.id)).unwrap();
        toast.show(
          `Bạn đã xoá thành công phòng ${room.name} ở tầng ${room.floor}.`,
          "success"
        );
      } catch (error) {
        toast.show(error as string, "error");
      }
    }
  };

  const handleSaveAddRoom = (newRoomData: NewRoomData) => {
    if (!selectedApartmentId) {
      toast.show("Vui lòng chọn toà nhà trước khi tạo phòng!", "info");
      return;
    } else {
      dispatch(addRoom(newRoomData));
      toast.show(
        `Bạn đã tạo thành công phòng ${newRoomData.name} thuộc tầng ${newRoomData.floor}.`,
        "success"
      );
      setIsAddModalOpen(false);
    }
  };

  const handleSaveEditRoom = async (editedRoom: Room) => {
    if (await confirm.show(`Bạn có chắc muốn sửa thông tin phòng không?`)) {
      try {
        await dispatch(updateRoom(editedRoom)).unwrap();
        toast.show(
          `Bạn đã sửa thành công phòng ${editedRoom.name} thuộc tầng ${editedRoom.floor}.`,
          "success"
        );
        setIsEditModalOpen(false);
        setCurrentRoom(null);
      } catch (error) {
        toast.show(error as string, "error");
      }
    }
  };

  const getRoomActions = (room: Room): ActionMenuItem[] => [
    {
      label: "Sửa thông tin phòng",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => handleOpenEditModal(room),
    },
    {
      label: "Xóa phòng",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleDeleteRoom(room),
      className: "text-red-600",
    },
  ];
  console.log(displayGroups);

  return (
    <PageLayout
      user={userState.user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý phòng trọ"
      pageIcon={DoorClosed}
      loadingStatus={loadingStatus}
      error={error}
      onRetry={handleFetchRooms}
      apartmentName={selectedApartment?.name || "Vui lòng chọn một tòa nhà"}
    >
      <RoomStats rooms={rooms} />
      <PageToolbar>
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Tìm kiếm */}
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm theo số phòng hoặc tên người thuê..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 shadow-md"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          {/* 2. Lọc Tình trạng */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as Room["status"] | "Tất cả")
              }
              className="w-full appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 bg-white shadow-md text-gray-500"
            >
              <option value="Tất cả">Tất cả tình trạng</option>
              {ROOM_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {getStatusVN(status)}
                </option>
              ))}
            </select>
            <Funnel className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          {/* 3. Lọc Tầng */}
          <div className="relative">
            <select
              value={floorFilter}
              onChange={(e) =>
                setFloorFilter(
                  e.target.value === "Tất cả"
                    ? "Tất cả"
                    : Number(e.target.value)
                )
              }
              className="w-full appearance-none pl-10 pr-4 py-2 border text-gray-400  border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 bg-white shadow-md"
            >
              <option value="Tất cả">Tất cả các tầng</option>
              {floors.map((floor) => (
                <option key={floor} value={floor}>
                  Tầng {floor}
                </option>
              ))}
            </select>
            <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center bg-green-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-green-700 hover:scale-95 transition duration-150 md:w-auto"
          >
            <Plus className="h-5 w-5" />
            <span className="ml-2 font-medium">Thêm phòng mới</span>
          </button>
        </div>
      </PageToolbar>

      <div className="space-y-8">
        {loadingStatus === "succeeded" && displayGroups.length === 0 && (
          <div className="text-center p-10 bg-white rounded-lg shadow text-gray-500">
            Không tìm thấy phòng nào khớp với bộ lọc của bạn.
          </div>
        )}

        {/* Hiển thị các nhóm phòng */}
        {loadingStatus === "succeeded" &&
          displayGroups.map((group) => (
            <div
              key={group.floor}
              className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden"
            >
              {/* Header tầng */}
              <div
                className="bg-green-50 px-4 py-3 border-b border-green-100 flex items-center justify-between cursor-pointer hover:bg-green-100 transition select-none"
                onClick={() => toggleFloor(group.floor)}
              >
                <h3 className="font-bold text-green-800 flex items-center gap-2">
                  {expandedFloors[group.floor] ? (
                    <ChevronDown className="h-5 w-5" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                  Tầng {group.floor === 0 ? "Chưa xác định" : group.floor}
                  <span className="text-xs bg-white text-green-600 px-2 py-0.5 rounded-full border border-green-200">
                    {} phòng
                  </span>
                </h3>
              </div>

              {/* BẢNG DANH SÁCH PHÒNG */}
              {expandedFloors[group.floor] && (
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto border-collapse text-sm">
                    <thead className="bg-gray-100 text-gray-700 uppercase text-xs font-semibold">
                      <tr>
                        <th className="px-4 py-3 border-b text-center w-12">
                          STT
                        </th>
                        <th className="px-4 py-3 border-b text-left">
                          Tên phòng
                        </th>
                        <th className="px-4 py-3 border-b text-left">
                          Người thuê
                        </th>
                        <th className="px-4 py-3 border-b text-right">
                          Giá thuê
                        </th>
                        <th className="px-4 py-3 border-b text-right">
                          Tiền nợ
                        </th>
                        <th className="px-4 py-3 border-b text-center">
                          Diện tích
                        </th>
                        <th className="px-4 py-3 border-b text-center">
                          Tình trạng
                        </th>
                        <th className="px-4 py-3 border-b text-left">
                          Ghi chú
                        </th>
                        <th className="px-4 py-3 border-b text-center w-24">
                          Thao tác
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rooms.map((room, index) => (
                        <tr
                          key={room.id}
                          className="hover:bg-gray-50 transition-colors duration-100 border-b"
                        >
                          <td className="px-4 py-3 text-center text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {room.name}
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            {room.tenant ? (
                              <div className="flex flex-col">
                                <span className="font-medium text-gray-800">
                                  {room.tenant}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {room.stayingPeople}/{room.maxOccupancy} người
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-400 italic">
                                Trống
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-700 font-semibold">
                            {formatCurrency(room.price)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={
                                room.debt > 0
                                  ? "text-red-500 font-medium"
                                  : "text-gray-400"
                              }
                            >
                              {formatCurrency(room.debt)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {room.area} m²
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase inline-block whitespace-nowrap ${getStatusColor(
                                room.status
                              )}`}
                            >
                              {getStatusVN(room.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600 text-sm truncate max-w-[150px]">
                            {room.note || "—"}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex justify-center">
                              <ActionMenu actions={getRoomActions(room)} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* Modals */}
      {selectedApartmentId && (
        <AddRoomModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveAddRoom}
          apartmentId={selectedApartmentId}
          selectedApartment={selectedApartment}
        />
      )}

      {currentRoom && (
        <EditRoomModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setCurrentRoom(null);
          }}
          onSave={handleSaveEditRoom}
          room={currentRoom}
          selectedApartment={selectedApartment}
        />
      )}
    </PageLayout>
  );
};

export default RoomPage;
