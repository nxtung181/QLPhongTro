import type { LoadingStatus } from "../../utils/type";
import type { Room } from "../room/Room";

export interface BillServiceItem {
  id: number;
  type: string;
  description: string;
  unitAmount: number;
  quantity: number;
  amount: number;
  serviceId?: number;
}

export interface BillTenantInfo {
  id: number;
  email: string;
  name: string | null;
  phone: string | null;
}

export interface Bill {
  id: number;
  type: "room";

  room: Room;

  totalServiceCost: number;
  totalAmount: number;
  roomPrice: number;

  items: BillServiceItem[];
  tenant: BillTenantInfo;

  status: "pending" | "paid" | "overdue" | "issued" | "draft";

  dueDate: string;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface BillResponse {
  status: number;
  data: {
    bills: Bill[];
  };
}

export type BillStatusFilter = "all" | "pending" | "paid" | "missing";

export interface BillCreateRequest {
  roomId: number;
  month: number;
  year: number;
}

export interface BillState {
  bills: Bill[];
  loadingStatus: LoadingStatus;
  error: string | null;
}
