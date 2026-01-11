import type { LoadingStatus } from "../../utils/type";

type unitType = "kWh" | "Khối" | "Người" | "Phòng" ;

interface Service {
  id: number;
  isUtilityReading: boolean;
  name: string;
  unit: unitType;
  note?: string;
}

interface ServiceRequest {
  apartmentId: number;
  isUtilityReading: boolean;
  name: string;
  unit: unitType;
  note?: string;
}

type ServiceResponse = Service;

interface RoomService {
  roomServiceId: number;
  serviceId: number;
  name: string;
  price: number;
  unit: unitType;
  oldIndex?: number;
  newIndex?: number;
  quantity?: number;
  total?: number;
}

interface RoomWithServices {
  roomId: number;
  roomName: string;
  roomServices: RoomService[];
}

interface ServiceState {
  services: Service[];
  roomWithServices: RoomWithServices[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

export type {
  unitType,
  Service,
  ServiceRequest,
  ServiceResponse,
  ServiceState,
  RoomWithServices,
  RoomService,
};
