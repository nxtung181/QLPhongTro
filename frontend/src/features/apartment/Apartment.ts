import type { LoadingStatus } from "../../utils/type";

export interface Apartment {
  id: number;
  name: string;
  address: string;
  numberOfFloors: number;
  note?: string;

  numberOfRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRate: number;

  bankName?: string;
  bankShortName?: string;
  bankBin?: string;
  bankAccountNumber?: string;
  bankOwnerName?: string;
}

export type NewApartmentRequest = Omit<
  Apartment,
  "numberOfRooms" | "occupiedRooms" | "availableRooms" | "occupancyRate" | "id"
>;

export type EditApartmentRequest = Omit<
  Apartment,
  "occupiedRooms" | "availableRooms" | "occupancyRate" | "numberOfRooms"
>;

export type AddApartmentResponse = Omit<
  Apartment,
  "occupiedRooms" | "availableRooms" | "occupancyRate" | "numberOfRooms"
>;

export interface ApartmentState {
  apartments: Apartment[];
  selectedApartmentId: number | null;
  loadingStatus: LoadingStatus;
  error: string | null;
}

export interface UpdateApartmentBank {
  id: number;
  bankName: string;
  bankShortName: string;
  bankBin: string;
  bankAccountNumber: string;
  bankOwnerName: string;
  isActiveBank: boolean;
}
