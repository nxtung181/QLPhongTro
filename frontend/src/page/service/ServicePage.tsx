import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash,
  Search,
  Cog,
  List,
  Table,
  Zap,
  CalendarClock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { formatCurrency } from "../../utils/format";
import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";

import {
  fetchServices,
  addService,
  updateService,
  deleteService,
  fetchRoomServices,
  batchUpdateRoomServices,
  batchDeleteRoomServices,
} from "../../features/service/serviceSlice";
import { fetchRooms } from "../../features/room/roomSlice";

import type {
  Service,
  ServiceRequest,
  unitType,
  RoomWithServices,
  RoomService,
} from "../../features/service/Service";

import AddServiceModal from "./components/AddServiceModal";
import EditServiceModal from "./components/EditServiceModal";
import EditRoomServicesModal from "./components/EditRoomServiceModal";
import PageLayout from "../../components/layout/PageLayout";
import type { ActionMenuItem } from "../../components/common/ActionMenu";
import ActionMenu from "../../components/common/ActionMenu";
import PageToolbar from "../../components/layout/PageToolBar";

const SERVICE_UNITS: unitType[] = ["kWh", "Khối", "Người", "Phòng"];
type ServicePageTab = "manage" | "assign";

const ServicePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<ServicePageTab>("assign");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState<Service | null>(null);
  const [isEditRoomServicesModalOpen, setIsEditRoomServicesModalOpen] =
    useState(false);
  const [currentRoomForEdit, setCurrentRoomForEdit] =
    useState<RoomWithServices | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedFloors, setExpandedFloors] = useState<Record<number, boolean>>(
    {}
  );

  const userState = useAppSelector((state) => state.user);
  const { apartments, selectedApartmentId } = useAppSelector(
    (state) => state.apartment
  );
  const { services, roomWithServices, loadingStatus, error } = useAppSelector(
    (state) => state.service
  );
  const { rooms } = useAppSelector((state) => state.room);

  const selectedApartment = apartments.find(
    (b) => b.id === selectedApartmentId
  );

  useEffect(() => {
    if (selectedApartmentId) {
      dispatch(fetchServices(selectedApartmentId));
      dispatch(
        fetchRoomServices({
          apartmentId: selectedApartmentId,
          status: "active",
        })
      );
      if (!rooms || rooms.length === 0) {
        dispatch(fetchRooms(selectedApartmentId));
      }
    }
  }, [dispatch, selectedApartmentId]);

  const filteredServices = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        (s.note && s.note.toLowerCase().includes(term))
    );
  }, [services, searchTerm]);

  const handleOpenAddModal = () => setIsAddModalOpen(true);
  const handleOpenEditModal = (s: Service) => {
    setCurrentService(s);
    setIsEditModalOpen(true);
  };
  const handleDeleteService = async (s: Service) => {
    if (await confirm.show(`Bạn có chắc muốn xoá dịch vụ ${s.name} không?`)) {
      try {
        await dispatch(deleteService(s.id)).unwrap();
        toast.show(`Xoá thành công dịch vụ ${s.name}.`, "success");
      } catch (error) {
        console.log(error);
        toast.show("Đã xảy ra lỗi khi xoá dịch vụ, vui lòng thử lại.", "error");
      }
    }
  };
  const handleSaveAddService = (data: ServiceRequest) => {
    dispatch(addService(data));
    toast.show(`Đã thêm thành công dịch vụ ${data.name}.`, "success");
    setIsAddModalOpen(false);
  };
  const handleSaveEditService = async (data: Service) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn sửa dịch vụ này thành ${data.name} không?`
      )
    ) {
      try {
        await dispatch(updateService(data)).unwrap();
        toast.show(`Bạn đã sửa thành công dịch vụ ${data.name}.`, "success");
        setIsEditModalOpen(false);
        setCurrentService(null);
      } catch (error) {
        console.log(error);
        toast.show("Đã có lỗi xảy ra khi sửa dịch vụ.", "error");
      }
    }
  };

  const handleOpenEditRoomServicesModal = (r: RoomWithServices) => {
    setCurrentRoomForEdit(r);
    setIsEditRoomServicesModalOpen(true);
  };

  const handleCloseEditRoomServicesModal = () => {
    setIsEditRoomServicesModalOpen(false);
    setCurrentRoomForEdit(null);
  };

  const handleSaveRoomServices = async (
    roomId: number,
    updatedServices: RoomService[]
  ) => {
    if (selectedApartmentId) {
      if (
        await confirm.show(
          `Bạn có chắc muốn sửa các thông tin dịch vụ của phòng này không?`
        )
      ) {
        try {
          await dispatch(
            batchUpdateRoomServices({
              apartmentId: selectedApartmentId,
              roomId,
              services: updatedServices,
            })
          ).unwrap();
          handleCloseEditRoomServicesModal();
        } catch (error) {
          console.log(error);
          toast.show("Đã xảy ra lỗi khi sửa dịch vụ của phòng.", "error");
        }
      }
    }
  };

  const handleBatchDeleteRoomServices = async (rWS: RoomWithServices) => {
    if (rWS.roomServices.length === 0) {
      toast.show(`Phòng ${rWS.roomName} không còn dịch vụ nào.`, "info");
    } else if (
      await confirm.show(
        `Bạn có chắc muốn xoá toàn bộ dịch vụ của phòng ${rWS.roomName} không?`
      )
    ) {
      try {
        dispatch(batchDeleteRoomServices(rWS.roomId));
        toast.show(
          `Xoá thành công toàn bộ dịch vụ của phòng ${rWS.roomName}.`,
          "success"
        );
      } catch (error) {
        toast.show(error as string, "error");
      }
    }
  };

  const getServiceActions = (s: Service): ActionMenuItem[] => [
    {
      label: "Sửa",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => handleOpenEditModal(s),
    },
    {
      label: "Xóa",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleDeleteService(s),
      className: "text-red-600",
    },
  ];
  const getRoomServiceActions = (r: RoomWithServices): ActionMenuItem[] => [
    {
      label: "Sửa",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => handleOpenEditRoomServicesModal(r),
    },
    {
      label: "Xóa tất cả",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleBatchDeleteRoomServices(r),
      className: "text-red-600",
    },
  ];

  const groupedRooms = useMemo(() => {
    const groups: Record<number, RoomWithServices[]> = {};
    roomWithServices.forEach((rs) => {
      const roomInfo = rooms.find((r) => r.id === rs.roomId);
      const floor = roomInfo?.floor || 0;
      if (!groups[floor]) groups[floor] = [];
      groups[floor].push(rs);
    });
    Object.keys(groups).forEach((f) => {
      groups[Number(f)].sort((a, b) => a.roomName.localeCompare(b.roomName));
    });
    return groups;
  }, [roomWithServices, rooms]);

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

  const PriceCell = ({ service }: { service: RoomService }) => (
    <div className="text-center p-2 min-w-[100px]">
      <div className="font-semibold text-gray-800">
        {formatCurrency(service.price)}
      </div>
      {(service.unit === "kWh" || service.unit === "Khối") &&
        service.oldIndex !== undefined && (
          <div className="text-[10px] text-blue-600 mt-0.5 bg-blue-50 rounded px-1 inline-block">
            Cũ: {service.oldIndex}
          </div>
        )}
    </div>
  );

  const renderManageTab = () => (
    <>
      <PageToolbar>
        <div className="w-full">
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm dịch vụ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700"
            disabled={!selectedApartmentId}
          >
            <Plus className="h-5 w-5 mr-2" /> Thêm dịch vụ
          </button>
        </div>
      </PageToolbar>

      <div className="bg-white rounded-lg shadow overflow-hidden mt-4">
        <table className="min-w-full text-sm border-collapse">
          <thead className="bg-gray-100 text-gray-700 font-semibold uppercase text-xs">
            <tr>
              <th className="px-4 py-3 border-b w-16 text-center">STT</th>
              <th className="px-4 py-3 border-b text-left">Tên dịch vụ</th>
              <th className="px-4 py-3 border-b text-left w-48">Loại phí</th>
              <th className="px-4 py-3 border-b text-center w-24">Đơn vị</th>
              <th className="px-4 py-3 border-b text-left">Ghi chú</th>
              <th className="px-4 py-3 border-b text-center w-24">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredServices.map((service, index) => (
              <tr key={service.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-center text-gray-500">
                  {index + 1}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {service.name}
                </td>
                <td className="px-4 py-3">
                  {service.isUtilityReading ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                      <Zap className="w-3.5 h-3.5" /> Ghi chỉ số
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                      <CalendarClock className="w-3.5 h-3.5" /> Cố định
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="px-2 py-1 bg-gray-100 rounded text-gray-600 text-xs font-medium border border-gray-200">
                    {service.unit}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 italic">
                  {service.note || "—"}
                </td>
                <td className="px-4 py-3 text-center">
                  <ActionMenu actions={getServiceActions(service)} />
                </td>
              </tr>
            ))}
            {filteredServices.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  Chưa có dịch vụ nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );

  const renderAssignTab = () => (
    <div className="space-y-6">
      {roomWithServices.length === 0 && (
        <div className="text-center p-10 bg-white rounded-lg shadow text-gray-500">
          Không có phòng nào hoặc đang tải dữ liệu...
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
                    <th className="px-4 py-3 border-b text-left sticky left-0 bg-gray-50 z-10 min-w-[120px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                      Phòng
                    </th>
                    {services.map((col) => (
                      <th
                        key={col.id}
                        className="px-4 py-3 border-b text-center min-w-[100px]"
                      >
                        {col.name}{" "}
                        <span className="text-[10px] normal-case text-gray-400 block">
                          ({col.unit})
                        </span>
                      </th>
                    ))}
                    <th className="px-4 py-3 border-b text-center sticky right-0 bg-gray-50 z-10 min-w-[80px] shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {groupedRooms[floor].map((room) => (
                    <tr
                      key={room.roomId}
                      className="hover:bg-blue-50/50 transition-colors"
                    >
                      <td className="px-4 py-2 font-bold text-gray-700 sticky left-0 bg-white hover:bg-blue-50/50 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                        {room.roomName}
                      </td>
                      {services.map((col) => {
                        const assigned = room.roomServices.find(
                          (rs) => rs.serviceId === col.id
                        );
                        return (
                          <td
                            key={col.id}
                            className="px-2 py-2 border-l border-gray-100 align-middle"
                          >
                            {assigned ? (
                              <PriceCell service={assigned} />
                            ) : (
                              <div className="text-center text-gray-300 text-xs">
                                —
                              </div>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-2 text-center sticky right-0 bg-white hover:bg-blue-50/50 z-10 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                        <ActionMenu actions={getRoomServiceActions(room)} />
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
  );

  return (
    <PageLayout
      user={userState.user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý dịch vụ"
      pageIcon={Cog}
      apartmentName={selectedApartment?.name}
      loadingStatus={loadingStatus}
      error={error}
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
            <Table className="w-4 h-4" /> Dịch vụ theo phòng
          </button>
          <button
            onClick={() => setActiveTab("manage")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              activeTab === "manage"
                ? "border-green-500 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <List className="w-4 h-4" /> Danh sách Dịch vụ
          </button>
        </nav>
      </div>

      {activeTab === "assign" ? renderAssignTab() : renderManageTab()}

      {selectedApartmentId && (
        <AddServiceModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveAddService}
          apartmentId={selectedApartmentId}
          serviceUnits={SERVICE_UNITS}
        />
      )}
      {currentService && (
        <EditServiceModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setCurrentService(null);
          }}
          onSave={handleSaveEditService}
          service={currentService}
          serviceUnits={SERVICE_UNITS}
        />
      )}
      <EditRoomServicesModal
        isOpen={isEditRoomServicesModalOpen}
        onClose={handleCloseEditRoomServicesModal}
        onSave={handleSaveRoomServices}
        room={currentRoomForEdit}
        allApartmentServices={services}
      />
    </PageLayout>
  );
};

export default ServicePage;
