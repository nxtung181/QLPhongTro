export interface CashFlowChartDto {
  month: string;
  paid: number;
  unpaid: number;
}

export interface UtilityChartDto {
  month: string;
  values: Record<string, number>;
}
export interface IncomeStructureDto {
  expectIncome: number;
  otherIncome: number;
  service: number;
}
export interface MonthlyFinanceData {
  month: number;
  year: number;
  label: string;
  income: number;
  expense: number;
  profit: number;
}

export interface ChartMonth {
  year: number;
  month: number;
  label: string;
}