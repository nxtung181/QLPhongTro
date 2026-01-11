import type { LoadingStatus } from "../../utils/type";

export interface UtilityReadingDetail {
  id: number;
  name: string;
  price: number;
  unit: string;
  oldIndex: number;
  newIndex: number;
  totalPrice: number;
}

export interface RoomUtilityReadings {
  roomId: number;
  roomName: string;
  month: number;
  year: number;
  readings: UtilityReadingDetail[];
}

export interface CreateUtilityReadingRequest {
  roomServiceId: number;
  month: number;
  year: number;
  oldIndex: number;
  newIndex: number;
  pricePerUnit: number;
}


export interface UpdateUtilityReadingRequest {
  id: number;
  month: number;
  year: number;
  oldIndex: number;
  newIndex: number;
  pricePerUnit: number;
}

export interface UtilityReadingPreFill {
  roomServiceId: number;
  serviceName: string;
  unit: string;
  price: number;
  oldIndex: number;
}


export interface UtilityReadingState {
  readings: RoomUtilityReadings[];
  preFillData: UtilityReadingPreFill[];
  loadingStatus: LoadingStatus;
  createStatus: LoadingStatus;
  updateStatus: LoadingStatus;
  error: string | null;
}
