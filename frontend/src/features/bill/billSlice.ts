import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Bill, BillCreateRequest, BillState } from "./Bill";
import {
  apiFetchBills,
  apiDeleteBill,
  apiAddBill,
  apiConfirmBills,
  apiConfirmPayment,
} from "./billApi";
import type { RejectValue } from "../../utils/type";

const initialState: BillState = {
  bills: [],
  loadingStatus: "idle",
  error: null,
};

export const fetchBills = createAsyncThunk<
  Bill[],
  { apartmentId: number; month: number; year: number },
  RejectValue
>("bill/fetchBills", async (params, { rejectWithValue }) => {
  try {
    const bills = await apiFetchBills(
      params.apartmentId,
      params.month,
      params.year
    );
    console.log(bills);

    return bills.map((bill) => {
      const items = bill.items || [];
      const serviceItems = items.filter((i) => i.type === "service");

      const activeContract = bill.room.contracts.find(
        (c) => c.status === "active"
      );

      const roomPrice = activeContract
        ? activeContract.rentalPrice
        : bill.room.price;

      const totalServiceCost = bill.totalAmount - roomPrice;

      return {
        ...bill,
        items: items,
        totalServiceCost: totalServiceCost,
        roomPrice: roomPrice,

        services: serviceItems.map((s) => ({
          ...s,
          serviceId: s.id,
          total: s.amount,
        })),
      };
    });
  } catch (error: any) {
    console.log(error);
    if (error.statusCode === 404) {
      return [];
    }

    const message =
      error.response?.data?.message || error.message || "Lỗi tải hóa đơn";
    return rejectWithValue(message);
  }
});

export const confirmBills = createAsyncThunk<number[], number[], RejectValue>(
  "bill/confirm-bulk",
  async (ids, { rejectWithValue }) => {
    try {
      await apiConfirmBills(ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const addBill = createAsyncThunk<Bill, BillCreateRequest, RejectValue>(
  "bill/add",
  async (data, { rejectWithValue }) => {
    try {
      const response = await apiAddBill(data);
      return response;
    } catch (err: any) {
      return rejectWithValue(err.message || "Lỗi tạo hóa đơn");
    }
  }
);

export const deleteBill = createAsyncThunk<number, number, RejectValue>(
  "bill/delete",
  async (billId, { rejectWithValue }) => {
    try {
      await apiDeleteBill(billId);
      return billId;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const payBill = createAsyncThunk<
  { id: number; status: string },
  { billId: number; amount: number },
  { rejectValue: string }
>("bill/pay", async ({ billId, amount }, { rejectWithValue }) => {
  try {
    await apiConfirmPayment(billId, amount);
    return { id: billId, status: "paid" };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Lỗi thanh toán");
  }
});

const billSlice = createSlice({
  name: "bill",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBills.pending, (state) => {
        state.loadingStatus = "loading";
      })
      .addCase(fetchBills.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        state.bills = action.payload;
      })
      .addCase(fetchBills.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload || "Lỗi";
      })
      .addCase(confirmBills.fulfilled, (state, action) => {
        const confirmedIds = action.payload;
        state.bills.forEach((bill) => {
          if (confirmedIds.includes(bill.id)) {
            bill.status = "pending";
          }
        });
      })
      .addCase(payBill.fulfilled, (state, action) => {
        const { id, status } = action.payload;
        const bill = state.bills.find((b) => b.id === id);
        if (bill) {
          bill.status = status as any;
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(deleteBill.fulfilled, (state, action) => {
        state.bills = state.bills.filter((b) => b.id !== action.payload);
      })
      .addCase(addBill.pending, (state) => {
        state.loadingStatus = "loading";
      })
      .addCase(addBill.fulfilled, (state) => {
        state.loadingStatus = "succeeded";
      })
      .addCase(addBill.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload || "Lỗi tạo hóa đơn";
      });
  },
});

export default billSlice.reducer;
