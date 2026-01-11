import axiosClient from "../../config/axiosClient";

export interface StatisticRangeParams {
  fromMonth: number;
  fromYear: number;
  toMonth: number;
  toYear: number;
}

export interface FinanceChartResponse {
  summary: {
    totalIncome: number;
    totalExpense: number;
    profit: number;
  };
  chartData: Array<{
    month: number;
    year: number;
    label: string;
    income: number;
    expense: number;
    profit: number;
  }>;
}

const apiFetchIncomeStructure = async (
  apartmentId: number,
  params: StatisticRangeParams
): Promise<any> => {
  const response = await axiosClient.get(
    `/statistics/income-structure/apartment/${apartmentId}`,
    { params }
  );
  return response.data;
};

export const apiFetchFinanceChart = async (
  apartmentId: number,
  params: any
): Promise<FinanceChartResponse> => {
  const response = await axiosClient.get(
    `/statistics/finance-chart/apartment/${apartmentId}`,
    { params }
  );
  return response.data;
};

const apiFetchUtilityReadingStatistic = async (
  apartmentId: number,
  params: StatisticRangeParams
): Promise<any> => {
  const response = await axiosClient.get(
    `/statistics/utility-reading/apartment/${apartmentId}`,
    { params }
  );
  return response.data;
};


const apiFetchCashflowStatistic = async (
  apartmentId: number,
  params: StatisticRangeParams
): Promise<any> => {
  const response = await axiosClient.get(
    `/statistics/cashflow/apartment/${apartmentId}`,
    { params }
  );
  return response.data;
};


export {
  apiFetchIncomeStructure,
  apiFetchUtilityReadingStatistic,
  apiFetchCashflowStatistic,
};