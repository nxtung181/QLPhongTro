import axiosClient from "../../config/axiosClient";
import type {
  BaseAsset,
  RoomAsset,
  CreateBaseAssetPayload,
  UpdateBaseAssetPayload,
  AddAssetToRoomPayload,
  AddBulkAssetToRoomPayload,
  UpdateRoomAssetPayload,
  UpdateBulkRoomAssetPayload,
  RoomAssetSummary,
} from "./Asset";


const apiFetchBaseAssets = async (
  apartmentId: number
): Promise<BaseAsset[]> => {
  const response = await axiosClient.get(`/assets/apartment/${apartmentId}`);
  console.log(response);
  return response.data;
};

const apiCreateBaseAsset = async (
  payload: CreateBaseAssetPayload
): Promise<BaseAsset> => {
  const response = await axiosClient.post("/assets", payload);
  return response.data;
};

const apiUpdateBaseAsset = async (
  id: number,
  payload: UpdateBaseAssetPayload
): Promise<boolean> => {
  const response = await axiosClient.put(`/assets/${id}`, payload);
  return response.data;
};

const apiDeleteBaseAsset = async (id: number): Promise<boolean> => {
  const response = await axiosClient.delete(`/assets/${id}`);
  return response.data;
};


const apiFetchRoomAssets = async (roomId: number): Promise<RoomAsset[]> => {
  const response = await axiosClient.get(`/assets/room/${roomId}`);
  return response.data;
};

const apiAddAssetToRoom = async (
  roomId: number,
  payload: AddAssetToRoomPayload
): Promise<RoomAsset> => {
  const response = await axiosClient.post(`/assets/room/${roomId}`, payload);
  return response.data;
};

const apiAddBulkAssetsToRoom = async (
  roomId: number,
  payload: AddBulkAssetToRoomPayload
): Promise<RoomAsset[]> => {
  const response = await axiosClient.post(
    `/assets/room/${roomId}/bulk`,
    payload
  );
  return response.data;
};

const apiUpdateRoomAsset = async (
  roomAssetId: number,
  payload: UpdateRoomAssetPayload
): Promise<boolean> => {
  const response = await axiosClient.put(
    `/assets/room-asset/${roomAssetId}`,
    payload
  );
  return response.data;
};

const apiUpdateBulkRoomAssets = async (
  roomId: number,
  payload: UpdateBulkRoomAssetPayload
): Promise<boolean> => {
  const response = await axiosClient.put(
    `/assets/room/${roomId}/bulk`,
    payload
  );
  return response.data;
};

const apiDeleteRoomAsset = async (roomAssetId: number): Promise<boolean> => {
  const response = await axiosClient.delete(
    `/assets/room-asset/${roomAssetId}`
  );
  return response.data;
};

const apiFetchRoomAssetSummary = async (
  apartmentId: number
): Promise<RoomAssetSummary[]> => {
  const response = await axiosClient.get(
    `/assets/room-asset/apartment/${apartmentId}`
  );

  return response.data;
};

export {
  apiFetchBaseAssets,
  apiCreateBaseAsset,
  apiUpdateBaseAsset,
  apiDeleteBaseAsset,
  apiFetchRoomAssets,
  apiAddAssetToRoom,
  apiAddBulkAssetsToRoom,
  apiUpdateRoomAsset,
  apiUpdateBulkRoomAssets,
  apiDeleteRoomAsset,
  apiFetchRoomAssetSummary,
};
