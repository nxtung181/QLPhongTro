import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { ResidentState, ResidentRoom } from "./Resident";
import {
  apiGetBillDetails,
  apiGetBills,
  apiGetMyContract,
  apiGetPaymentMethods,
  apiGetRoommates,
  apiGetUtilityReadings,
} from "./residentApi";

const initialState: ResidentState = {
  rooms: [],
  selectedRoom: null,
  roommates: [],
  utilityReadings: [],
  bills: [],
  billDetail: null,
  paymentMethods: [],
  loadingStatus: "idle",
  error: null,
};

export const fetchMyRooms = createAsyncThunk(
  "resident/fetchRooms",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiGetMyContract();
      return response || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRoomDetails = createAsyncThunk(
  "resident/fetchDetails",
  async (
    params: { contractId: number; month: number; year: number; userId: number },
    { rejectWithValue }
  ) => {
    try {
      const { contractId, month, year, userId } = params;

      const [roommates, readings, bills] = await Promise.all([
        apiGetRoommates(contractId),
        apiGetUtilityReadings(contractId, month, year),
        apiGetBills(),
      ]);

      return { roommates, readings, bills };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchBillDetails = createAsyncThunk(
  "resident/fetchBillDetail",
  async (billId: number, { rejectWithValue }) => {
    try {
      const bill = await apiGetBillDetails(billId);
      console.log(bill);
      return bill;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPaymentMethods = createAsyncThunk(
  "resident/fetchPaymentMethods",
  async (billId: number, { rejectWithValue }) => {
    try {
      const methods = await apiGetPaymentMethods(billId);
      return methods;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const residentSlice = createSlice({
  name: "resident",
  initialState,
  reducers: {
    selectRoom: (state, action: PayloadAction<ResidentRoom>) => {
      state.selectedRoom = action.payload;
    },
    clearResidentData: (state) => {
      state.rooms = [];
      state.selectedRoom = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyRooms.pending, (state) => {
        state.loadingStatus = "loading";
      })
      .addCase(fetchMyRooms.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        state.rooms = Array.isArray(action.payload) ? action.payload : [];

        if (state.rooms.length > 0 && !state.selectedRoom) {
          state.selectedRoom = state.rooms[0];
        }
      })
      .addCase(fetchBillDetails.fulfilled, (state, action) => {
        state.billDetail = action.payload;
        state.loadingStatus = "succeeded";
      })
      .addCase(fetchPaymentMethods.fulfilled, (state, action) => {
        state.paymentMethods = action.payload;
        state.loadingStatus = "succeeded";
      })
      .addCase(fetchMyRooms.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload as string;
      })
      .addCase(fetchRoomDetails.fulfilled, (state, action) => {
        state.roommates = action.payload.roommates;
        state.utilityReadings = action.payload.utilityReadings;
        state.bills = Array.isArray(action.payload.bills)
          ? action.payload.bills
          : [];

        state.loadingStatus = "succeeded";
      });
  },
});

export const { selectRoom, clearResidentData } = residentSlice.actions;
export default residentSlice.reducer;
