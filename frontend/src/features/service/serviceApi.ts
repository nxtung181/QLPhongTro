import axiosClient from "../../config/axiosClient";
import type {
  RoomService,
  RoomWithServices,
  Service,
  ServiceRequest,
  ServiceResponse,
} from "./Service";

const apiFetchServices = async (apartmentId: number): Promise<Service[]> => {
  const response = await axiosClient.get(`/services/apartment/${apartmentId}`);
  return response.data;
};

const apiAddService = async (
  newService: ServiceRequest
): Promise<ServiceResponse> => {
  const response = await axiosClient.post("/services", newService);
  return response.data;
};

const apiUpdateService = async (updateService: Service): Promise<Service> => {
  const id = updateService.id;
  const response = await axiosClient.put(`services/${id}`, updateService);
  return response.data;
};

const apiDeleteService = async (serviceId: number) => {
  await axiosClient.delete(`/services/${serviceId}`);
};

const apiFetchRoomServices = async (
  apartmentId: number,
  status: string
): Promise<RoomWithServices[]> => {
  const response = await axiosClient.get(
    `/services/room-services/apartment/${apartmentId}?status=${status}`
  );
  return response.data;
};

const apiBatchUpdateRoomServices = async (
  apartmentId: number,
  roomId: number,
  servicesReq: RoomService[]
): Promise<RoomService[]> => {
  const services = servicesReq.map((s) => ({
    roomServiceId: s.roomServiceId ?? undefined,
    serviceId: s.serviceId,
    price: Number(s.price),
  }));
  const req = { apartmentId, roomId, services };

  const response = await axiosClient.put(`/services/room-services/update`, req);
  console.log(response);
  return response.data;
};

const apiBatchDeleteRoomServices = async (roomId: number) => {
  await axiosClient.delete(`services/room-services/room/${roomId}`);
};

export {
  apiFetchServices,
  apiAddService,
  apiUpdateService,
  apiDeleteService,
  apiFetchRoomServices,
  apiBatchUpdateRoomServices,
  apiBatchDeleteRoomServices,
};
