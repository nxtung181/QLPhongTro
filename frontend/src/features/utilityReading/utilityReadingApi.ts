import axiosClient from "../../config/axiosClient";
import type {
  CreateUtilityReadingRequest,
  UpdateUtilityReadingRequest,
  RoomUtilityReadings,
  UtilityReadingPreFill,
} from "./UtilityReading";

const apiGetUtilityReadings = async (
  apartmentId: number,
  month: number,
  year: number
): Promise<RoomUtilityReadings[]> => {
  const response = await axiosClient.get(
    `/utility-readings/apartment/${apartmentId}`,
    {
      params: { month, year },
    }
  );
  console.log(response);
  return response.data;
};

const apiGetRoomServicesForReading = async (
  roomId: number
): Promise<UtilityReadingPreFill[]> => {
  const response = await axiosClient.get(
    `/services/room/${roomId}/utility-reading-service`
  );
  console.log(response.data);
  return response.data;
};

const apiCreateUtilityReading = async (
  data: CreateUtilityReadingRequest
): Promise<number> => {
  console.log(data);
  const response = await axiosClient.post("/utility-readings", data);
  return response.data;
};

const apiUpdateUtilityReading = async (
  data: UpdateUtilityReadingRequest
): Promise<boolean> => {
  const { id, ...body } = data;
  const response = await axiosClient.put(`/utility-readings/${id}`, body);
  return response.data;
};

const apiDeleteUtilityReading = async (readingId: number): Promise<boolean> => {
  const response = await axiosClient.delete(`/utility-readings/${readingId}`);
  return response.data;
};

export {
  apiGetUtilityReadings,
  apiGetRoomServicesForReading, 
  apiCreateUtilityReading,
  apiUpdateUtilityReading,
  apiDeleteUtilityReading,
};

