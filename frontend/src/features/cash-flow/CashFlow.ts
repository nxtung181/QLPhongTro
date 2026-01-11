export type CashFlowType = "INCOME" | "EXPENSE";

export type CashFlowCategory =
  | "ROOM_RENT"
  | "SERVICE_FEE"
  | "REPAIR"
  | "SALARY"
  | "OTHER";

export interface CashFlow {
  id: number;
  type: CashFlowType;
  category: CashFlowCategory;
  amount: number;
  flowDate: string;
  note?: string;
  apartmentId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CashFlowRequest {
  type: CashFlowType;
  category: CashFlowCategory;
  amount: number;
  flowDate: string;
  note: string;
  apartmentId: number;
}

export const getCategoryLabel = (cat: CashFlowCategory) => {
  const map: Record<string, string> = {
    ROOM_RENT: "Tiền thuê phòng",
    SERVICE_FEE: "Phí dịch vụ",
    REPAIR: "Sửa chữa / Bảo trì",
    SALARY: "Lương nhân viên",
    OTHER: "Khác",
  };
  return map[cat] || cat;
};
