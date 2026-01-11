import type { LoadingStatus } from "../../utils/type";
import type { Service } from "../service/Service";

type ContractStatus = "active" | "expired" | "reserved";
type contractTypes = "auto" | "fixed";

interface Contract {
  id: number;

  roomId: number;
  roomName: string;

  tenantId?: number;
  tenantName: string;
  tenantPhone: string;
  tenantCitizenId: string;

  startDate: string;
  endDate: string;

  rentPeriod: number;
  rentalPrice: number;
  deposit: number;
  contractType: contractTypes;

  services: Service[];

  status: ContractStatus;
  note?: string;
}

interface ContractRepresentative {
  tenantId: number;
  name: string;
  phone: string;
  citizenId: string;
}

interface ContractService {
  serviceId: number;
  name?: string;
  price?: number;
  quantity?: number;
  unit?: string;
  servicePrice?: number;
  initialIndex?: number;
}

interface ContractRequest {
  roomId: number;
  roomName: string;
  representative: ContractRepresentative;

  mainTenantId: number;
  services: ContractService[];

  startDate: string;
  endDate: string;
  contractType: contractTypes;

  rentPeriod: number;

  rentalPrice: number;
  deposit: number;
  status: string;

  note?: string;
  templateId?: number
}

interface EditContractRequest extends ContractRequest {
  id: number;
}

interface RoomInfo {
  id: number;
  name: string;
  roomPrice: number;
}

interface RepresentativeInfo {
  id: number;
  name: string;
  phone: string;
  cccd: string;
}

interface ContractResponse {
  id: number;
  room: RoomInfo;
  representative: RepresentativeInfo;
  startDate: string;
  rentPeriod: number;
  endDate: string;
  rentalPrice: number;
  deposit: number;
  note?: string;
  status: ContractStatus;
}

interface ContractState {
  contracts: Contract[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

export type {
  Contract,
  ContractState,
  ContractStatus,
  ContractRequest,
  EditContractRequest,
  ContractResponse,
  RoomInfo,
  RepresentativeInfo,
  ContractService,
  contractTypes,
};
