import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../config/axiosClient";

export const fetchSystemStatus = createAsyncThunk(
  "system/fetchStatus",
  async () => {
    const res = await axiosClient.get("auth/system/status");
    return res.data;
  }
);

interface SystemState {
  initialized: boolean | null;
}

const initialState: SystemState = {
  initialized: null,
};

const systemSlice = createSlice({
  name: "system",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchSystemStatus.fulfilled, (state, action) => {
      state.initialized = action.payload.initialized;
    });
    builder.addCase(fetchSystemStatus.rejected, (state) => {
      state.initialized = true;
    });
  },
});

export default systemSlice.reducer;
