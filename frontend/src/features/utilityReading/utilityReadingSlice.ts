import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  UtilityReadingState,
  CreateUtilityReadingRequest,
  UpdateUtilityReadingRequest,
  RoomUtilityReadings,
} from "./UtilityReading";
import {
  apiGetUtilityReadings,
  apiCreateUtilityReading,
  apiUpdateUtilityReading,
  apiDeleteUtilityReading,
  apiGetRoomServicesForReading,
} from "./utilityReadingApi";

const initialState: UtilityReadingState = {
  readings: [],
  preFillData: [],
  loadingStatus: "idle",
  createStatus: "idle",
  updateStatus: "idle",
  error: null,
};
export const fetchUtilityReadings = createAsyncThunk<
  RoomUtilityReadings[],
  { apartmentId: number; month: number; year: number },
  { rejectValue: string }
>(
  "utilityReading/fetch",
  async ({ apartmentId, month, year }, { rejectWithValue }) => {
    try {
      const data = await apiGetUtilityReadings(apartmentId, month, year);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Lỗi tải danh sách chỉ số");
    }
  }
);

export const fetchRoomServicesForRecording = createAsyncThunk(
  "utilityReading/fetchPreFill",
  async (roomId: number, { rejectWithValue }) => {
    try {
      const data = await apiGetRoomServicesForReading(roomId);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Lỗi lấy thông tin dịch vụ");
    }
  }
);

export const createUtilityReading = createAsyncThunk<
  void,
  CreateUtilityReadingRequest,
  { rejectValue: string }
>("utilityReading/create", async (data, { rejectWithValue }) => {
  try {
    await apiCreateUtilityReading(data);
  } catch (error: any) {
    return rejectWithValue(error.message || "Lỗi tạo chỉ số");
  }
});

export const updateUtilityReading = createAsyncThunk<
  void,
  UpdateUtilityReadingRequest,
  { rejectValue: string }
>("utilityReading/update", async (data, { rejectWithValue }) => {
  try {
    await apiUpdateUtilityReading(data);
  } catch (error: any) {
    return rejectWithValue(error.message || "Lỗi cập nhật chỉ số");
  }
});

export const deleteUtilityReading = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("utilityReading/delete", async (readingId, { rejectWithValue }) => {
  try {
    await apiDeleteUtilityReading(readingId);
    return readingId;
  } catch (error: any) {
    return rejectWithValue(error.message || "Lỗi xóa chỉ số");
  }
});


const utilityReadingSlice = createSlice({
  name: "utilityReading",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.createStatus = "idle";
      state.updateStatus = "idle";
      state.error = null;
    },
    clearPreFillData: (state) => {
      state.preFillData = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUtilityReadings.pending, (state) => {
        state.loadingStatus = "loading";
      })
      .addCase(fetchUtilityReadings.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        state.readings = action.payload;
      })
      .addCase(fetchUtilityReadings.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload || "Lỗi tải dữ liệu";
      });

    builder.addCase(
      fetchRoomServicesForRecording.fulfilled,
      (state, action) => {
        state.preFillData = action.payload;
      }
    );

    builder
      .addCase(createUtilityReading.pending, (state) => {
        state.createStatus = "loading";
      })
      .addCase(createUtilityReading.fulfilled, (state) => {
        state.createStatus = "succeeded";
      })
      .addCase(createUtilityReading.rejected, (state, action) => {
        state.createStatus = "failed";
        state.error = action.payload || "Lỗi tạo mới";
      });

    builder
      .addCase(updateUtilityReading.pending, (state) => {
        state.updateStatus = "loading";
      })
      .addCase(updateUtilityReading.fulfilled, (state) => {
        state.updateStatus = "succeeded";
      })
      .addCase(updateUtilityReading.rejected, (state, action) => {
        state.updateStatus = "failed";
        state.error = action.payload || "Lỗi cập nhật";
      });

    builder.addCase(deleteUtilityReading.fulfilled, (state, action) => {
      const deletedId = action.payload;
      state.readings = state.readings.map((room) => ({
        ...room,
        readings: room.readings.filter((r) => r.id !== deletedId),
      }));
    });
  },
});

export const { resetStatus, clearPreFillData } = utilityReadingSlice.actions;
export default utilityReadingSlice.reducer;
