import axiosClient from "../../config/axiosClient";
import type { Room, NewRoomData } from "./Room";

const apiFetchRooms = async (apartmentId: number): Promise<Room[]> => {
  const response = await axiosClient.get(`/rooms/apartment/${apartmentId}`);
  return response.data;
};

const apiAddRoom = async (newRoomData: NewRoomData): Promise<Room> => {
  const response = await axiosClient.post("/rooms", newRoomData);
  return response.data;
};

const apiUpdateRoom = async (room: Room): Promise<Room> => {
  const { tenant, debt, stayingPeople, ...updateRoom } = room;
  const response = await axiosClient.put(`/rooms/${room.id}`, updateRoom);
  const updatedRoom = { ...response.data, tenant, debt, stayingPeople };
  return updatedRoom;
};

const apiDeleteRoom = async (roomId: number): Promise<void> => {
  await axiosClient.delete(`/rooms/${roomId}`);
};

export { apiFetchRooms, apiAddRoom, apiUpdateRoom, apiDeleteRoom };
