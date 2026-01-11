import axiosClient from "../../config/axiosClient";
import type {
  Bill,
  MonthlyReading,
  ResidentRoom,
  Roommate,
  UtilityReading,
} from "./Resident";

const apiGetMyContract = async (): Promise<ResidentRoom[] | null> => {
  const response = await axiosClient.get("/contract/tenant");

  if (response.data?.rooms && response.data.rooms.length > 0) {
    return response.data.rooms;
  }
  return null;
};

const apiGetRoommates = async (contractId: number): Promise<Roommate[]> => {
  const response = await axiosClient.get(`/tenants/contract/${contractId}`);
  return response.data;
};

const apiGetUtilityReadings = async (
  contractId: number,
  month: number,
  year: number
): Promise<UtilityReading[]> => {
  const response = await axiosClient.get(
    `/utility-readings/contract/${contractId}`,
    { params: { month, year } }
  );
  return response.data;
};

const apiCreatePayment = async (
  billId: number,
  method: string
): Promise<PaymentResponse> => {
  const response = await axiosClient.post("/payment/create", {
    billId,
    method,
  });
  return response.data;
};

const apiGetPayment = async (id: number): Promise<PaymentResponse> => {
  const response = await axiosClient.get(`/payment/${id}`);
  return response.data;
};

const apiCancelPayment = async (id: number): Promise<PaymentResponse> => {
  const response = await axiosClient.post(`/payment/${id}/canceled`, { id });
  return response.data;
};

const apiPaidPayment = async (id: number, amount: number): Promise<PaymentResponse> => {
  const response = await axiosClient.post(`/payment/${id}/paid`, { id, amount });
  return response.data;
};

const apiGetBills = async (): Promise<Bill[]> => {
  const response = await axiosClient.get(`/bill/tenant`);
  console.log(response);
  return response.data.bills || [];
};

const apiGetBillDetails = async (id: number): Promise<Bill> => {
  console.log("ID trước khi call: ", id);
  const response = await axiosClient.get(`/bill/${id}`);
  console.log("Trả về: ", response);
  return response.data.bill;
};

const apiGetPaymentMethods = async (billId: number): Promise<string[]> => {
  const response = await axiosClient.post(`/payment/method`, { billId });
  console.log(response);
  return response.data || [];
};

const apiGetUtilityReadingsTimeRange = async (
  contractId: number,
  fromMonth: number,
  fromYear: number,
  toMonth: number,
  toYear: number
): Promise<MonthlyReading[]> => {
  console.log(fromMonth, fromYear, toMonth, toYear);
  const response = await axiosClient.get(
    `/utility-readings/contract/${contractId}/time-range`,
    {
      params: {
        fromMonth,
        fromYear,
        toMonth,
        toYear,
      },
    }
  );
  console.log(contractId);
  console.log(response);
  return response.data;
};

export {
  apiGetMyContract,
  apiGetRoommates,
  apiGetUtilityReadings,
  apiCreatePayment,
  apiGetBills,
  apiGetUtilityReadingsTimeRange,
  apiGetBillDetails,
  apiGetPaymentMethods,
  apiGetPayment,
  apiCancelPayment,
  apiPaidPayment
};
