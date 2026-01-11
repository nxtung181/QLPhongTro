import axiosClient from "../../config/axiosClient";
import type {
  TenantInRoom,
  Vehicle,
  VehicleCreateRequest,
  VehicleUpdateRequest,
} from "./Vehicle";

const apiFetchTenantInRoom = async (
  roomId: number
): Promise<TenantInRoom[]> => {
  const middle = await axiosClient.get(`/tenants/by-room/${roomId}/active`);
  const tenants = middle.data;
  const response = tenants.map((tenant) => ({
    tenantName: tenant.tenantName,
    id: tenant.contractTenantId,
  }));
  return response;
};

const apiFetchVehicles = async (apartmentId: number): Promise<Vehicle[]> => {
  const response = await axiosClient.get(
    `/vehicle/by-apartment/${apartmentId}`
  );
  return response.data;
};

const apiCreateVehicle = async (createdVehicle: VehicleCreateRequest) => {
  const response = await axiosClient.post("/vehicle", createdVehicle);
  return response.data;
};

const apiUpdateVehicle = async (
  vehicleToUpdate: VehicleUpdateRequest
): Promise<VehicleUpdateRequest> => {
  const { id, ...sendData } = vehicleToUpdate;
  await axiosClient.put(`/vehicle/${vehicleToUpdate.id}`, sendData);
  return vehicleToUpdate;
};

const apiDeleteVehicle = async (idVehicleToDelete: number): Promise<number> => {
  await axiosClient.delete(`/vehicle/${idVehicleToDelete}`);
  return idVehicleToDelete;
};

export {
  apiFetchVehicles,
  apiFetchTenantInRoom,
  apiCreateVehicle,
  apiUpdateVehicle,
  apiDeleteVehicle,
};
