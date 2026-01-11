import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import type {
  Service,
  ServiceRequest,
  ServiceState,
  RoomWithServices,
  RoomService,
} from "./Service";

import {
  apiFetchServices,
  apiAddService,
  apiUpdateService,
  apiDeleteService,
  apiFetchRoomServices,
  apiBatchUpdateRoomServices,
  apiBatchDeleteRoomServices,
} from "./serviceApi";
import type { RejectValue } from "../../utils/type";

const initialState: ServiceState = {
  services: [],
  roomWithServices: [],
  loadingStatus: "idle",
  error: null,
};

export const fetchServices = createAsyncThunk<Service[], number, RejectValue>(
  "service/fetchServices",
  async (apartmentId, { rejectWithValue }) => {
    try {
      return await apiFetchServices(apartmentId);
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi tải danh sách dịch vụ");
    }
  }
);

export const addService = createAsyncThunk<
  Service,
  ServiceRequest,
  RejectValue
>("service/addService", async (newService, { rejectWithValue }) => {
  try {
    const addedService = await apiAddService(newService);
    return addedService;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi thêm dịch vụ");
  }
});

export const updateService = createAsyncThunk<Service, Service, RejectValue>(
  "service/updateService",
  async (updateService, { rejectWithValue }) => {
    try {
      const updatedService = await apiUpdateService(updateService);
      return updatedService;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi sửa dịch vụ");
    }
  }
);

export const deleteService = createAsyncThunk<number, number, RejectValue>(
  "service/deleteService",
  async (serviceId, { rejectWithValue }) => {
    try {
      await apiDeleteService(serviceId);
      return serviceId;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi xóa dịch vụ");
    }
  }
);

export const fetchRoomServices = createAsyncThunk<
  RoomWithServices[],
  { apartmentId: number; status: string },
  RejectValue
>("service/fetchRoomServices", async (params, { rejectWithValue }) => {
  try {
    return await apiFetchRoomServices(params.apartmentId, params.status);
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi tải dịch vụ theo phòng");
  }
});

export const batchUpdateRoomServices = createAsyncThunk<
  { roomId: number; services: RoomService[] },
  { apartmentId: number; roomId: number; services: RoomService[] },
  RejectValue
>(
  "service/batchUpdateRoomServices",
  async ({ apartmentId, roomId, services }, { rejectWithValue }) => {
    try {
      await apiBatchUpdateRoomServices(apartmentId, roomId, services);
      return { roomId, services };
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi cập nhật dịch vụ phòng");
    }
  }
);

export const batchDeleteRoomServices = createAsyncThunk<
  number,
  number,
  RejectValue
>(
  "service/batchDeleteRoomServices",
  async (roomId: number, { rejectWithValue }) => {
    try {
      await apiBatchDeleteRoomServices(roomId);
      return roomId;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi xoá dịch vụ hàng loạt");
    }
  }
);

const serviceSlice = createSlice({
  name: "service",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.services = action.payload;
        state.loadingStatus = "succeeded";
      })
      .addCase(addService.fulfilled, (state, action) => {
        state.services.push(action.payload);
        state.loadingStatus = "succeeded";
      })
      .addCase(updateService.fulfilled, (state, action) => {
        const index = state.services.findIndex(
          (s) => s.id === action.payload.id
        );
        if (index !== -1) {
          state.services[index] = action.payload;
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(deleteService.fulfilled, (state, action) => {
        state.services = state.services.filter((s) => s.id !== action.payload);
        state.loadingStatus = "succeeded";
      })
      .addCase(fetchRoomServices.fulfilled, (state, action) => {
        state.roomWithServices = action.payload;
        state.loadingStatus = "succeeded";
      })
      .addCase(batchUpdateRoomServices.fulfilled, (state, action) => {
        const { roomId, services } = action.payload;

        const roomIndex = state.roomWithServices.findIndex(
          (r) => r.roomId === roomId
        );

        state.roomWithServices[roomIndex].roomServices = services;

        state.loadingStatus = "succeeded";
      })
      .addCase(batchDeleteRoomServices.fulfilled, (state, action) => {
        const deletedRoomWithServices = state.roomWithServices.find(
          (rWS) => rWS.roomId === action.payload
        );

        if (deletedRoomWithServices) deletedRoomWithServices.roomServices = [];

        state.loadingStatus = "succeeded";
      })

      .addMatcher(
        (action) =>
          action.type.endsWith("/pending") &&
          action.type.startsWith("service/"),
        (state) => {
          state.loadingStatus = "loading";
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.endsWith("/rejected") &&
          action.type.startsWith("service/"),
        (state) => {
          state.loadingStatus = "failed";
          state.error = "Lỗi chức năng dịch vụ";
        }
      );
  },
});

export default serviceSlice.reducer;
