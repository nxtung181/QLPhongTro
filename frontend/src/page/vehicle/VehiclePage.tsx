import { Motorbike, Pencil, Trash } from "lucide-react";
import PageLayout from "../../components/layout/PageLayout";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { useEffect, useState } from "react";
import {
  apiCreateVehicle,
  apiDeleteVehicle,
  apiFetchTenantInRoom,
  apiFetchVehicles,
  apiUpdateVehicle,
} from "../../features/vehicle/vehicleApi";
import PageToolbar from "../../components/layout/PageToolBar";
import type {
  TenantInRoom,
  Vehicle,
  VehicleCreateRequest,
  VehicleUpdateRequest,
} from "../../features/vehicle/Vehicle";
import { fetchRooms } from "../../features/room/roomSlice";
import { useToast } from "../../hooks/useToast";
import ActionMenu, {
  type ActionMenuItem,
} from "../../components/common/ActionMenu";
import { useConfirm } from "../../hooks/useConfirm";
import CreateVehicleModal from "./components/CreateVehicleModal";
import UpdateVehicleModal from "./components/UpdateVehicleModal";

const initVehicleToUpdate: Vehicle = {
  id: 0,
  type: "",
  color: "",
  plateNumber: "",
  contractTenantId: 0,
  tenantName: "Người sở hữu",
  roomName: "Phòng",
};

const VehiclePage = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const confirm = useConfirm();
  const [vehicleList, setVehicleList] = useState<Vehicle[]>([]);
  const [tenantList, setTenantList] = useState<TenantInRoom[]>([]);
  const [selectedVehicle, setSelectedVehicle] =
    useState<Vehicle>(initVehicleToUpdate);
  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
  const [isOpenUpdateModal, setIsOpenUpdateModal] = useState(false);

  const user = useAppSelector((state) => state.user.user);
  const { apartments, selectedApartmentId } = useAppSelector(
    (state) => state.apartment
  );
  const rooms = useAppSelector((state) => state.room.rooms);

  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const fetchVehicles = async () => {
    if (!selectedApartmentId) {
      setVehicleList([]);
      return;
    }

    if (rooms.length === 0) {
      dispatch(fetchRooms(selectedApartmentId));
    }

    try {
      const data = await apiFetchVehicles(selectedApartmentId);
      setVehicleList(data);
      console.log(data);
    } catch (error) {
      console.error(error);
      setVehicleList([]);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [selectedApartmentId]);


  const handleSelectRoom = async (roomId: number) => {
    const tenantInRoom: TenantInRoom[] = await apiFetchTenantInRoom(roomId);

    if (tenantInRoom.length === 0) toast.show("Phòng này chưa có ai", "info");

    setTenantList(tenantInRoom);

    if (tenantInRoom.length !== 0) {
      setIsOpenCreateModal(true);
    }

    console.log(tenantInRoom);
  };

  const handleCreateVehicle = async (vehicle: VehicleCreateRequest) => {
    await apiCreateVehicle(vehicle);
    fetchVehicles();
    toast.show(`Bạn đã tạo thành công phương tiện.`, "success");
  };

  const handleUpdateVehicle = async (vehicle: VehicleUpdateRequest) => {
    await apiUpdateVehicle(vehicle);
    fetchVehicles();
    toast.show(`Bạn đã sửa thành công phương tiện.`, "success");
  };

  const handleOpenEditModal = async (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setIsOpenUpdateModal(true);
  };

  const handleDeleteVehicle = async (vehicle: Vehicle) => {
    if (
      await confirm.show(
        `Bạn có muốn xoá xe của ${vehicle.tenantName} tại phòng ${vehicle.roomName} không?`
      )
    ) {
      try {
        await apiDeleteVehicle(vehicle.id);
        fetchVehicles();
        toast.show("Đã xoá phương tiện thành công!", "success");
      } catch (error) {
        console.log(error);
      }
    }
  };

  const getVehicleAction = (vehicle: Vehicle): ActionMenuItem[] => {
    return [
      {
        label: "Sửa thông tin",
        icon: <Pencil className="h-4 w-4" />,
        onClick: () => handleOpenEditModal(vehicle),
      },
      {
        label: "Xoá phương tiện",
        icon: <Trash className="h-4 w-4 text-red-600" />,
        onClick: () => handleDeleteVehicle(vehicle),
      },
    ];
  };

  return (
    <>
      <PageLayout
        user={user}
        apartments={apartments}
        title="Quản lý xe lưu trú"
        pageIcon={Motorbike}
        selectedApartment={selectedApartment}
        apartmentName={
          selectedApartment
            ? selectedApartment.name
            : "Vui lòng chọn toà nhà để quản lý"
        }
        loadingStatus="succeeded"
      >
        <PageToolbar>
          <div className="flex flex-shrink-0 ml-auto">
            <select
              className="w-full p-2.5 border-2 border-green-100 bg-green-50/50 rounded-lg text-green-700 font-semibold focus:border-green-500 focus:ring-0 cursor-pointer transition hover:bg-green-50"
              value={"Chọn phòng để thêm phương tiện"}
              onChange={(e) => handleSelectRoom(Number(e.target.value))}
            >
              <option value="">+ Chọn phòng cần thêm phương tiện</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>
        </PageToolbar>
        {vehicleList.length === 0 && (
          <div className="w-11/12 mx-auto my-6 flex flex-col items-center justify-center  p-6 bg-white border border-gray-200 rounded-xl shadow-sm ">
            <div className="w-12 h-12 flex items-center justify-center bg-blue-50 text-blue-500 rounded-full mb-3">
              🚗
            </div>
            <h2 className="text-base font-semibold text-gray-700">
              Chưa có phương tiện nào
            </h2>
            <p className="text-sm text-gray-500 mt-1 text-center">
              Thêm phương tiện để quản lý thuận tiện hơn
            </p>
          </div>
        )}

        {vehicleList.length !== 0 && (
          <div className="bg-white rounded-lg shadow overflow-hidden mt-4">
            <table className="min-w-full text-sm border-collapse">
              <thead className="bg-gray-100 text-gray-700 font-semibold uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 border-b w-16 text-center">STT</th>

                  <th className="px-4 py-3 border-b text-center ">
                    Người dùng
                  </th>

                  <th className="px-4 py-3 border-b text-center">
                    Phương tiện
                  </th>
                  <th className="px-4 py-3 border-b text-center w-24">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vehicleList.map((vehicle, index) => (
                  <tr key={vehicle.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-center text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 text-left text-gray-800">
                      <span className="px-2.5 py-1 rounded-full font-bold">
                        Chủ sở hữu: {vehicle.tenantName}
                      </span>
                      <br />
                      <span className="px-2.5 py-1 rounded-full text-sm text-gray-500">
                        Ở phòng: {vehicle.roomName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-left text-gray-800">
                      <span className="px-2.5 py-1 rounded-full font-sm">
                        Loại xe: <strong>{vehicle.type}</strong>
                      </span>
                      <br />
                      <span className="px-2.5 py-1 rounded-full font-sm">
                        Biển số xe: <strong>{vehicle.plateNumber}</strong>
                      </span>
                      <br />
                      <span className="px-2.5 py-1 rounded-full font-sm">
                        Màu xe: <strong>{vehicle.color}</strong>
                      </span>
                    </td>
                    <td>
                      <ActionMenu actions={getVehicleAction(vehicle)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PageLayout>
      {isOpenCreateModal && (
        <CreateVehicleModal
          isOpen={isOpenCreateModal}
          onClose={() => setIsOpenCreateModal(false)}
          onSave={handleCreateVehicle}
          tenantList={tenantList}
        />
      )}

      {isOpenUpdateModal && (
        <UpdateVehicleModal
          isOpen={isOpenUpdateModal}
          onClose={() => setIsOpenUpdateModal(false)}
          onSave={handleUpdateVehicle}
          vehicle={selectedVehicle}
        />
      )}
    </>
  );
};

export default VehiclePage;
