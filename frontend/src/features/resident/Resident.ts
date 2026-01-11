import type { LoadingStatus } from "../../utils/type";

interface Service {
  id: number;
  name: string;
  unit: string;
  price: number;
}

interface ContractInfo {
  id: number;
  startDate: string;
  endDate: string;
  rentalPrice: number;
  depositAmount: number;
  rentPeriod: number;
  status: string;
}

interface ResidentRoom {
  id: number;
  name: string;
  price: number;
  area: number;
  address: string;
  apartmentId: number;
  apartmentName: string;
  apartmentAddress: string;
  status: string;
  services: Service[];
  contract: ContractInfo;
}

interface Roommate {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  isMain: number;
}

interface UtilityReading {
  id: number;
  serviceName: string;
  month: number;
  year: number;
  oldIndex: number;
  newIndex: number;
  totalPrice: number;
}

interface ResidentState {
  rooms: ResidentRoom[];
  selectedRoom: ResidentRoom | null;
  roommates: Roommate[];
  utilityReadings: UtilityReading[];

  bills: Bill[];
  billDetail: any | null;
  paymentMethods: string[];
  loadingStatus: LoadingStatus;
  error: string | null;
}

interface PaymentTransaction {
  id: number;
  amount: number;
  status: "pending" | "paid" | "canceled";
  billId: number;
  createdAt: string;
}

interface PaymentResponse {
  payment: PaymentTransaction;
  QRCodeUrl: string | null;
}

interface BillItem {
  id: number;
  type: string;
  description: string;
  amount: number;
}

interface Bill {
  id: number;
  month: number;
  year: number;
  totalAmount: number;
  paidAmount: number;
  status: "issued" | "paid" | "overdue" | "canceled" | "pending" | "draft";
  dueDate: string;
  createdAt: string;
  items?: BillItem[];
}

interface ServiceReading {
  id: number;
  serviceId: number;
  serviceName: string;
  oldIndex: number;
  newIndex: number;
  usage: number;
  pricePerUnit: number;
  totalPrice: number;
  recordedAt: string;
}

interface MonthlyReading {
  year: number;
  month: number;
  services: ServiceReading[];
}

export type {
  ResidentRoom,
  Roommate,
  UtilityReading,
  ResidentState,
  PaymentTransaction,
  PaymentResponse,
  Bill,
  BillItem,
  ServiceReading,
  MonthlyReading,
};
