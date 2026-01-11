import axiosClient from "../../config/axiosClient";
import type {
  Apartment,
  AddApartmentResponse,
  EditApartmentRequest,
  NewApartmentRequest,
  UpdateApartmentBank,
} from "./Apartment";

const apiFetchApartments = async (): Promise<Apartment[]> => {
  const response = await axiosClient.get("/apartments");
  return response.data;
};

const apiAddApartment = async (
  newApartment: NewApartmentRequest
): Promise<AddApartmentResponse> => {
  console.log(newApartment);
  const response = await axiosClient.post("/apartments", newApartment);
  return response.data;
};

const apiUpdateApartment = async (
  updateApartment: EditApartmentRequest
): Promise<AddApartmentResponse> => {
  const id = updateApartment.id;
  const response = await axiosClient.put(`apartments/${id}`, updateApartment);
  return response.data;
};

const apiDeleteApartment = async (apartmentId: number) => {
  await axiosClient.delete(`/apartments/${apartmentId}`);
};

const apiGetListBank = async () => {
  const response = await axiosClient.get('/apartments/banks')
  return response.data.listBanks;
}

const apiGetBankOwnerName = async (bankBin: string, accountNumber: string) => {
  const response = await axiosClient.post('apartments/bankownername', { bankBin, accountNumber })
  console.log(response)
  return response.data.ownerName;
}

const apiUpdateApartmentBanking = async (data: UpdateApartmentBank) => {
  const response = await axiosClient.put(`apartments/${data.id}/bank`, data)
  console.log(response)
}

export {
  apiFetchApartments,
  apiAddApartment,
  apiDeleteApartment,
  apiUpdateApartment,
  apiGetListBank,
  apiGetBankOwnerName,
  apiUpdateApartmentBanking
};
