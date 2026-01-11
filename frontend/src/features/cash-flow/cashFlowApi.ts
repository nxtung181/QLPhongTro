import axiosClient from "../../config/axiosClient";
import type { CashFlow, CashFlowRequest } from "./CashFlow";

export const apiFetchCashFlows = async (
  apartmentId: number,
  month: number,
  year: number
): Promise<CashFlow[]> => {
  const response = await axiosClient.get(
    `/cash-flow/apartment/${apartmentId}`,
    { params: { month, year } }
  );
  return response.data;
};

export const apiGetTotalIncome = async (
  apartmentId: number,
  month: number,
  year: number
): Promise<any> => {
  const response = await axiosClient.get(
    `/statistics/total-income/apartment/${apartmentId}`,
    { params: { month, year } }
  );
  return response.data;
};

export const apiCreateCashFlow = async (
  data: CashFlowRequest
): Promise<CashFlow> => {
  const response = await axiosClient.post("/cash-flow", data);
  return response.data;
};

export const apiUpdateCashFlow = async (
  id: number,
  data: CashFlowRequest
): Promise<boolean> => {
  const response = await axiosClient.put(`/cash-flow/${id}`, data);
  return response.data;
};

export const apiDeleteCashFlow = async (id: number): Promise<void> => {
  await axiosClient.delete(`/cash-flow/${id}`);
};
