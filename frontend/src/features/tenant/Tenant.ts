import type { LoadingStatus } from "../../utils/type";

interface Tenant {
  id: number;

  name: string;
  phone: string;
  citizenId?: string;

  birthOfDate?: string;
  email?: string;
  hometown?: string;
  note?: string;
  leftAt?: string;
  linkedEmail?: string;

  isMain: number;

  status: string;
  joinedAt: string;
  roomName: string;
  roomId: number;
}

type NewTenantData = Omit<Tenant, "id" | "status">;

interface TenantState {
  tenants: Tenant[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

export type { Tenant, NewTenantData, TenantState };
