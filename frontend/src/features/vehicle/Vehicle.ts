import type { LoadingStatus } from "../../utils/type";

interface TenantInRoom {
  id: number;
  tenantName: string;
}

interface Vehicle {
  id: number;
  type: string;
  color: string;
  plateNumber: string;
  contractTenantId: number;
  tenantName: string;
  roomName: string;
}

type VehicleCreateRequest = Omit<Vehicle, "id" | "tenantName" | "roomName">;

type VehicleUpdateRequest = Omit<Vehicle, "tenantName" | "roomName">;

interface VehicleState {
  vehicles: Vehicle[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

export type {
  TenantInRoom,
  Vehicle,
  VehicleCreateRequest,
  VehicleUpdateRequest,
  VehicleState,
};
