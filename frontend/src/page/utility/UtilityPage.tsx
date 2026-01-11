import React, { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
  Search,
  Zap,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash,
  AlertTriangle,
} from "lucide-react";

import PageLayout from "../../components/layout/PageLayout";
import PageToolbar from "../../components/layout/PageToolBar";
import ActionMenu from "../../components/common/ActionMenu";
import RecordReadingModal from "./components/RecordReadingModal";
import EditAllReadingsModal from "./components/EditAllReadingModal";

import { formatCurrency } from "../../utils/format";
import {
  fetchUtilityReadings,
  createUtilityReading,
  deleteUtilityReading,
  updateUtilityReading,
  fetchRoomServicesForRecording,
  clearPreFillData,
} from "../../features/utilityReading/utilityReadingSlice";
import { fetchRooms } from "../../features/room/roomSlice";

import type { RoomUtilityReadings } from "../../features/utilityReading/UtilityReading";
import { useToast } from "../../hooks/useToast";
import { useConfirm } from "../../hooks/useConfirm";

const UtilityPage: React.FC = () => {
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.user);
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms } = useAppSelector((state) => state.room);

  const {
    readings = [],
    preFillData = [],
    loadingStatus,
    error,
  } = useAppSelector((state) => state.utilityReading);
  const toast = useToast();
  const confirm = useConfirm();

  const [targetDate, setTargetDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedRoomToRecord, setSelectedRoomToRecord] = useState<
    number | null
  >(null);
  const [isFetchingPreFill, setIsFetchingPreFill] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [roomToEdit, setRoomToEdit] = useState<RoomUtilityReadings | null>(
    null
  );

  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const loadReadings = () => {
    if (selectedApartmentId) {
      const month = targetDate.getMonth() + 1;
      const year = targetDate.getFullYear();
      dispatch(
        fetchUtilityReadings({ apartmentId: selectedApartmentId, month, year })
      );
      dispatch(fetchRooms(selectedApartmentId));
    }
  };

  useEffect(() => {
    loadReadings();
    handleCancelRecord();
  }, [dispatch, selectedApartmentId, targetDate]);

  const roomsNeedReading = useMemo(() => {
    const safeReadings = readings || [];
    const recordedRoomIds = safeReadings.map((r) => r.roomId);
    return rooms.filter(
      (room) => !recordedRoomIds.includes(room.id) && room.status === "occupied"
    );
  }, [rooms, readings]);

  const handleSelectRoomToRecord = async (roomIdString: string) => {
    const roomId = Number(roomIdString);
    if (!roomId) {
      handleCancelRecord();
      return;
    }

    setSelectedRoomToRecord(roomId);
    setIsFetchingPreFill(true);

    await dispatch(fetchRoomServicesForRecording(roomId));

    setIsFetchingPreFill(false);
  };

  const handleCancelRecord = () => {
    setSelectedRoomToRecord(null);
    dispatch(clearPreFillData());
  };

  const handleSaveReadings = async (payload: any[]) => {
    const month = targetDate.getMonth() + 1;
    const year = targetDate.getFullYear();

    const promises = payload.map((item) =>
      dispatch(
        createUtilityReading({
          roomServiceId: item.serviceId,
          oldIndex: item.oldIndex,
          newIndex: item.newIndex,
          month,
          year,
          pricePerUnit: item.price,
        })
      )
    );

    await Promise.all(promises);
    toast.show("Tạo bản ghi thành công!", "success");
    handleCancelRecord();
    loadReadings();
  };

  const handleOpenEditRoom = (roomData: RoomUtilityReadings) => {
    setRoomToEdit(roomData);
    setIsEditModalOpen(true);
  };

  const handleSaveEditRoom = async (updatedReadings: any[]) => {
    const month = targetDate.getMonth() + 1;
    const year = targetDate.getFullYear();

    try {
      const promises = updatedReadings.map((r) =>
        dispatch(updateUtilityReading({ ...r, month, year }))
      );
      await Promise.all(promises);
      toast.show("Sửa bản ghi thành công!", "success");
      loadReadings();
      setIsEditModalOpen(false);
      setRoomToEdit(null);
    } catch (e) {
      console.error("Lỗi cập nhật:", e);
    }
  };

  const handleDeleteRoom = async (roomData: RoomUtilityReadings) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn XÓA TOÀN BỘ chỉ số điện nước của ${roomData.roomName} trong tháng này không?`
      )
    ) {
      try {
        const promises = roomData.readings.map((r) =>
          dispatch(deleteUtilityReading(r.id))
        );
        await Promise.all(promises);
        loadReadings();
      } catch (error) {
        console.error("Lỗi xóa:", error);
      }
    }
  };

  const handleChangeMonth = (direction: "prev" | "next") => {
    setTargetDate((curr) => {
      const newDate = new Date(curr);
      newDate.setMonth(curr.getMonth() + (direction === "next" ? 1 : -1));
      return newDate;
    });
  };


  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý Điện Nước"
      pageIcon={Zap}
      loadingStatus={loadingStatus}
      apartmentName={selectedApartment?.name || "Vui lòng chọn toà nhà."}
      error={error}
      onRetry={loadReadings}
    >
      <PageToolbar>
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="relative col-span-1">
            <input
              type="text"
              placeholder="Tìm phòng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition shadow-sm "
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          <div className="flex justify-center items-center gap-3 col-span-1 bg-white py-1 px-2 rounded-lg border border-gray-200 shadow-sm w-full">
            <button
              onClick={() => handleChangeMonth("prev")}
              className="p-1.5 hover:bg-gray-100 rounded-md transition text-gray-600 mr-auto"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-base font-bold text-green-700 min-w-[140px] text-center select-none">
              Tháng {targetDate.getMonth() + 1}, {targetDate.getFullYear()}
            </span>
            <button
              onClick={() => handleChangeMonth("next")}
              className="p-1.5 hover:bg-gray-100 rounded-md transition text-gray-600 ml-auto"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="col-span-1">
            <select
              className="w-full p-2.5 border-2 border-green-100 bg-green-50/50 rounded-lg text-green-700 font-semibold focus:border-green-500 focus:ring-0 cursor-pointer transition hover:bg-green-50"
              value={selectedRoomToRecord || ""}
              onChange={(e) => handleSelectRoomToRecord(e.target.value)}
            >
              <option value="">+ Ghi chỉ số mới...</option>
              {roomsNeedReading.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} (Chưa ghi)
                </option>
              ))}
              {roomsNeedReading.length === 0 && (
                <option disabled>Đã ghi hết tháng này!</option>
              )}
            </select>
          </div>
        </div>
      </PageToolbar>

      {isFetchingPreFill && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20">
          <div className="bg-white p-4 rounded-lg shadow-lg flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-700 font-medium">
              Đang tải thông tin phòng...
            </span>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {(readings || [])
          .filter(
            (r) =>
              !searchTerm ||
              r.roomName.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((roomData) => (
            <div
              key={roomData.roomId}
              className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-200 group"
            >
              <div className="bg-gradient-to-r from-gray-50 to-white px-5 py-3 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 text-lg group-hover:text-green-700 transition-colors">
                  {roomData.roomName}
                </h3>
                <ActionMenu
                  actions={[
                    {
                      label: "Sửa chỉ số",
                      icon: <Pencil className="w-4 h-4" />,
                      onClick: () => handleOpenEditRoom(roomData),
                    },
                    {
                      label: "Xóa tất cả",
                      icon: <Trash className="w-4 h-4 text-red-500" />,
                      className: "text-red-600",
                      onClick: () => handleDeleteRoom(roomData),
                    },
                  ]}
                />
              </div>

              <div className="p-5 space-y-3">
                {roomData.readings.map((r) => {

                  const isMissingIndex =
                    r.oldIndex === undefined ||
                    r.oldIndex === null ||
                    r.newIndex === undefined ||
                    r.newIndex === null;

                  const isInvalidLogic =
                    !isMissingIndex && r.newIndex < r.oldIndex;

                  const hasIssue = isMissingIndex || isInvalidLogic;

                  return (
                    <div
                      key={r.id}
                      className="flex justify-between items-center text-sm pb-2 border-b border-dashed border-gray-100 last:border-0 last:pb-0"
                    >
                      <div>
                        <div className="font-medium text-gray-700">
                          {r.name}
                        </div>

                        {hasIssue ? (
                          <div className="text-red-500 text-xs mt-1 flex items-center font-medium bg-red-50 px-2 py-1 rounded-md border border-red-100">
                            <AlertTriangle size={12} className="mr-1" />
                            {isMissingIndex
                              ? "Thiếu dữ liệu chỉ số"
                              : "Chỉ số mới thấp hơn cũ!"}
                          </div>
                        ) : (
                          <div className="text-gray-400 text-xs mt-0.5">
                            {r.oldIndex} → <b>{r.newIndex}</b> (
                            {r.newIndex - r.oldIndex} {r.unit})
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <div
                          className={`font-semibold ${
                            hasIssue ? "text-red-500" : "text-green-600"
                          }`}
                        >
                          {formatCurrency(r.totalPrice)}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {formatCurrency(r.price)}/{r.unit}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-green-50/50 rounded-lg p-3 mt-3 flex justify-between items-center">
                  <span className="text-green-800 font-medium text-sm">
                    Tổng cộng
                  </span>
                  <span className="text-lg font-bold text-green-700">
                    {formatCurrency(
                      roomData.readings.reduce(
                        (sum, item) => sum + item.totalPrice,
                        0
                      )
                    )}
                  </span>
                </div>
              </div>
            </div>
          ))}

        {(!readings || readings.length === 0) &&
          !selectedRoomToRecord &&
          loadingStatus === "succeeded" && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-200">
              <div className="bg-gray-50 p-4 rounded-full mb-4">
                <Zap className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium mb-1">
                Chưa có dữ liệu điện nước cho tháng này.
              </p>
              <p className="text-sm text-gray-400">
                Vui lòng chọn phòng ở trên để bắt đầu ghi chỉ số.
              </p>
            </div>
          )}
      </div>

      {roomToEdit && (
        <EditAllReadingsModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          roomName={roomToEdit.roomName}
          readings={roomToEdit.readings}
          onSave={handleSaveEditRoom}
        />
      )}

      {selectedRoomToRecord && (
        <RecordReadingModal
          isOpen={!!selectedRoomToRecord}
          roomName={
            rooms.find((r) => r.id === selectedRoomToRecord)?.name || "Phòng"
          }
          services={isFetchingPreFill ? [] : preFillData}
          onSave={handleSaveReadings}
          onClose={handleCancelRecord}
        />
      )}
    </PageLayout>
  );
};

export default UtilityPage;
