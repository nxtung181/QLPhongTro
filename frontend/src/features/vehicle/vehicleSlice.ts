// import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import { apiFetchVehicles } from "./vehicleApi";
// import type { VehicleState } from "./Vehicle";

// const initialState: VehicleState = {
//   vehicles: [],
//   loadingStatus: "idle",
//   error: null,
// };

// const fetchVehicles = createAsyncThunk(
//   "vehicle/fetchVehicles",
//   async (apartmentId: number, { rejectWithValue }) => {
//     try {
//       const data = await apiFetchVehicles(apartmentId);
//       return data;
//     } catch (error) {
//       console.log(error);
//       return rejectWithValue("Lỗi khi lấy dữ liệu phương tiện");
//     }
//   }
// );

// // Slice
// const vehicleSlice = createSlice({
//   name: "vehicle",
//   initialState,
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchVehicles.fulfilled, (state, action) => {
//         state.vehicles = action.payload;
//         state.loadingStatus = "succeeded";
//         state.error = null;
//       })
//       .addMatcher(
//         (action) =>
//           action.type.endsWith("/rejected") &&
//           action.type.startsWith("vehicle/"),
//         (state, action) => {
//           state.loadingStatus = "failed";
//           state.error = action.payload;
//         }
//       );
//   },
// });

// export { fetchVehicles };

// export default vehicleSlice.reducer;
