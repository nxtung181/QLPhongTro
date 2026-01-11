import axiosClient from "../../config/axiosClient";
import type { Bill, BillCreateRequest } from "./Bill";

const apiFetchBills = async (
  apartmentId: number,
  month: number,
  year: number
): Promise<Bill[]> => {
  const response = await axiosClient.get(
    `/bill?apartmentId=${apartmentId}&month=${month}&year=${year}`
  );
  console.log(response);
  return response.data.bills;
};

const apiAddBill = async (data: BillCreateRequest): Promise<Bill> => {
  const response = await axiosClient.post("/bill", data);
  return response.data?.data?.bills || response.data;
};

const apiConfirmBills = async (ids: number[]): Promise<void> => {
  await axiosClient.post("bill/issued", { ids });
};

const apiDeleteBill = async (billId: number) => {
  await axiosClient.delete(`bill/${billId}`);
};

const apiConfirmPayment = async (billId: number, amount: number) => {
  const response = await axiosClient.post(`/payment/${billId}/paid`, {
    amount,
  });
  return response.data;
};

export {
  apiFetchBills,
  apiAddBill,
  apiConfirmBills,
  apiDeleteBill,
  apiConfirmPayment,
};
