import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  Apartment,
  ApartmentState,
  AddApartmentResponse,
  EditApartmentRequest,
  NewApartmentRequest,
} from "./Apartment";

import {
  apiFetchApartments,
  apiDeleteApartment,
  apiUpdateApartment,
  apiAddApartment,
} from "./apartmentApi";

const selectedApartmentId = localStorage.getItem("selectedApartmentId");

const initialState: ApartmentState = {
  apartments: [],
  selectedApartmentId: Number(selectedApartmentId),
  loadingStatus: "idle",
  error: null,
};

const fetchApartments = createAsyncThunk<
  Apartment[],
  void,
  { rejectValue: string }
>("apartment/fetchApartments", async (_, { rejectWithValue }) => {
  try {
    const apartmentList = await apiFetchApartments();
    return apartmentList;
  } catch {
    return rejectWithValue("Lỗi tải danh sách tòa nhà.");
  }
});

const addApartment = createAsyncThunk<
  Apartment,
  NewApartmentRequest,
  { rejectValue: string }
>(
  "apartment/addApartment",
  async (newApartment: NewApartmentRequest, { rejectWithValue }) => {
    try {
      const addedApartment: AddApartmentResponse = await apiAddApartment(
        newApartment
      );
      const data = {
        ...addedApartment,
        occupiedRooms: 0,
        availableRooms: 0,
        occupancyRate: 0,
        numberOfRooms: 0,
      };
      return data;
    } catch {
      return rejectWithValue("Lỗi thêm toà nhà.");
    }
  }
);

const deleteApartment = createAsyncThunk(
  "apartment/deleteApartment",
  async (apartmentId: number, { rejectWithValue }) => {
    try {
      await apiDeleteApartment(apartmentId);
      return apartmentId;
    } catch {
      return rejectWithValue("Lỗi xoá toà nhà.");
    }
  }
);

const updateApartment = createAsyncThunk<
  AddApartmentResponse,
  EditApartmentRequest,
  { rejectValue: string }
>(
  "apartment/updateApartment",
  async (apartmentToUpdate: EditApartmentRequest, { rejectWithValue }) => {
    try {
      const updatedApartment = await apiUpdateApartment(apartmentToUpdate);
      return updatedApartment;
    } catch {
      return rejectWithValue("Lỗi cập nhật thông tin toà nhà.");
    }
  }
);


const apartmentSlice = createSlice({
  name: "apartment",
  initialState,
  reducers: {
    selectApartment: (state, action: PayloadAction<number | null>) => {
      state.selectedApartmentId = action.payload;
      localStorage.setItem(
        "selectedApartmentId",
        `${state.selectedApartmentId}`
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApartments.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(fetchApartments.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        state.apartments = action.payload;
        state.error = null;
      })
      .addCase(fetchApartments.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.apartments = [];
        state.error = action.payload as string;
      })
      .addCase(deleteApartment.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(deleteApartment.fulfilled, (state, action) => {
        state.loadingStatus = "succeeded";
        console.log(action);
        state.apartments = state.apartments.filter(
          (b) => b.id != action.payload
        );
        state.error = null;
      })
      .addCase(deleteApartment.rejected, (state, action) => {
        state.apartments = [];
        state.error = action.payload as string;
        state.loadingStatus = "failed";
      })
      .addCase(updateApartment.fulfilled, (state, action) => {
        const updatedApartment = action.payload;
        state.apartments = state.apartments.map((b) =>
          b.id === updatedApartment.id ? { ...b, ...updatedApartment } : b
        );
        state.loadingStatus = "succeeded";
      })
      .addCase(updateApartment.pending, (state) => {
        state.loadingStatus = "loading";
      })
      .addCase(updateApartment.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload as string;
      })
      .addCase(addApartment.fulfilled, (state, action) => {
        const addedApartment = action.payload;
        const apartments = state.apartments;

        apartments.push(addedApartment);

        state.apartments = apartments;
        state.loadingStatus = "succeeded";
      });
  },
});

export { fetchApartments, deleteApartment, updateApartment, addApartment };
export const { selectApartment } = apartmentSlice.actions;

export default apartmentSlice.reducer;
