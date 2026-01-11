// src/features/contract/contractApi.ts
import axiosClient from "../../config/axiosClient";
import type { ContractRequest, EditContractRequest } from "./Contract";
import {
  mapContractRequestToCreatePayload,
  mapContractRequestToUpdatePayload,
} from "../../utils/mapData";

const apiAddContract = async (addContract: ContractRequest) => {
  const payload = mapContractRequestToCreatePayload(addContract);
  const response = await axiosClient.post("/contract", payload);
  return response.data;
};

const apiFetchContracts = async (apartmentId: number) => {
  const response = await axiosClient.get(`/contract/apartment/${apartmentId}`);

  const formattedData = response.data.map((contract: any) => ({
    ...contract,
    rentalPrice: contract.rentPrice,
  }));

  return formattedData;
};

const apiUpdateContract = async (updateContract: EditContractRequest) => {
  const payload = mapContractRequestToUpdatePayload(updateContract);
  const response = await axiosClient.put(
    `/contract/${updateContract.id}`,
    payload
  );
  return response.data;
};

const apiDeleteContract = async (contractId: number) => {
  const response = await axiosClient.delete(`/contract/${contractId}`);
  return response.data;
};

const apiTerminateContract = async (contractId: number) => {
  const response = await axiosClient.put(
    `/contract/${contractId}/end-contract`
  );
  return response.data;
};

const apiRenewContract = async (contractId: number) => {
  const response = await axiosClient.put(`/contract/${contractId}/renew`);
  return response.data;
};

const apiGetContractPdf = async (contractId: number): Promise<string> => {
  const response = await axiosClient.get(`/contract/${contractId}/pdf`);
  console.log(response.data);
  return response.data;
};

export {
  apiAddContract,
  apiFetchContracts,
  apiUpdateContract,
  apiDeleteContract,
  apiTerminateContract,
  apiRenewContract,
  apiGetContractPdf,
};
