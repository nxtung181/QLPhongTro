import type { LoadingStatus } from "../../utils/type";
type RoomStatus = "available" | "occupied" | "maintenance" | "reserved";

interface Room {
  id: number;
  name: string;
  price: number;
  area: number;
  floor: number;
  note: string;
  maxOccupancy: number;
  status: RoomStatus;
  tenant?: string | null;
  debt: number;
  stayingPeople: number;
}

type NewRoomData = {
  name: string;
  price: number;
  area: number;
  floor: number;
  maxOccupancy: number;
  status: RoomStatus;
  note: string;
  apartmentId: number;
};

interface RoomState {
  rooms: Room[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

export type { RoomState, Room, RoomStatus, NewRoomData };
