import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { Room, RoomState, NewRoomData } from "./Room";

import {
  apiFetchRooms,
  apiAddRoom,
  apiUpdateRoom,
  apiDeleteRoom,
} from "./roomApi";

type RejectValue = { rejectValue: string };

const initialState: RoomState = {
  rooms: [],
  loadingStatus: "idle",
  error: null,
};


export const fetchRooms = createAsyncThunk<Room[], number, RejectValue>(
  "room/fetchRooms",
  async (apartmentId, { rejectWithValue }) => {
    try {
      const data = await apiFetchRooms(apartmentId);
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi tải danh sách phòng.");
    }
  }
);

export const addRoom = createAsyncThunk<Room, NewRoomData, RejectValue>(
  "room/addRoom",
  async (newRoom, { rejectWithValue }) => {
    try {
      const data = await apiAddRoom(newRoom);
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi thêm phòng.");
    }
  }
);

export const updateRoom = createAsyncThunk<Room, Room, RejectValue>(
  "room/updateRoom",
  async (room, { rejectWithValue }) => {
    try {
      const data = await apiUpdateRoom(room);
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi cập nhật phòng.");
    }
  }
);

export const deleteRoom = createAsyncThunk<number, number, RejectValue>(
  "room/deleteRoom",
  async (roomId, { rejectWithValue }) => {
    try {
      await apiDeleteRoom(roomId);
      return roomId;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi xóa phòng.");
    }
  }
);


const roomSlice = createSlice({
  name: "room",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action: PayloadAction<Room[]>) => {
        state.loadingStatus = "succeeded";
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload as string;
      })
      .addCase(addRoom.fulfilled, (state, action: PayloadAction<Room>) => {
        const addedRoom = action.payload;
        state.rooms.push({ ...addedRoom, debt: 0 });
        state.loadingStatus = "succeeded";
      })
      .addCase(updateRoom.fulfilled, (state, action: PayloadAction<Room>) => {
        const index = state.rooms.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(deleteRoom.fulfilled, (state, action: PayloadAction<number>) => {
        state.rooms = state.rooms.filter((r) => r.id !== action.payload);
        state.loadingStatus = "succeeded";
      })
      .addMatcher(
        (action) =>
          action.type.endsWith("/pending") && action.type.startsWith("room/"),
        (state) => {
          if (state.loadingStatus === "idle") {
            state.loadingStatus = "loading";
          }
        }
      )
      .addMatcher(
        (action) =>
          action.type.endsWith("/rejected") && action.type.startsWith("room/"),
        (state) => {
          state.loadingStatus = "failed";
          state.error = "Lỗi không rõ đã xảy ra hãy thử lại xem.";
        }
      );
  },
});

export default roomSlice.reducer;
