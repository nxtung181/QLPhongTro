import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../config/axiosClient";

interface IssueState {
  pendingCount: number;
  status: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: IssueState = {
  pendingCount: 0,
  status: "idle",
};

export const fetchPendingCount = createAsyncThunk(
  "issue/fetchPendingCount",
  async (apartmentId: number, { rejectWithValue }) => {
    if (!apartmentId) return 0;

    try {

      const [resPending, resInprogress] = await Promise.all([
        axiosClient.get(`/issues/count/apartment/${apartmentId}`, {
          params: { status: "pending" },
        }),
        axiosClient.get(`/issues/count/apartment/${apartmentId}`, {
          params: { status: "inprogress" },
        }),
      ]);


      const count1 =
        typeof resPending.data === "number"
          ? resPending.data
          : resPending.data.count || 0;

      const count2 =
        typeof resInprogress.data === "number"
          ? resInprogress.data
          : resInprogress.data.count || 0;

      return count1 + count2;
    } catch (error: any) {
      return rejectWithValue(error.message || "Lỗi khi lấy số lượng issue");
    }
  }
);

const issueSlice = createSlice({
  name: "issue",
  initialState,
  reducers: {
    clearIssueCount: (state) => {
      state.pendingCount = 0;
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPendingCount.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchPendingCount.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.pendingCount = action.payload;
      })
      .addCase(fetchPendingCount.rejected, (state) => {
        state.status = "failed";
      });
  },
});

export const { clearIssueCount } = issueSlice.actions;
export default issueSlice.reducer;
