import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Tenant, NewTenantData, TenantState } from "./Tenant";
import {
  apiFetchTenants,
  apiAddTenant,
  apiUpdateTenant,
  apiDeleteTenant,
  apiMoveOutTenant,
} from "./tenantApi";

const initialState: TenantState = {
  tenants: [],
  loadingStatus: "idle",
  error: null,
};

const fetchTenants = createAsyncThunk<
  Tenant[],
  number,
  { rejectValue: string }
>(
  "tenant/fetchTenants",
  async (selectedApartmentId: number, { rejectWithValue }) => {
    try {
      const data = await apiFetchTenants(selectedApartmentId);
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi lấy người dùng!");
    }
  }
);

const addTenant = createAsyncThunk<
  Tenant,
  NewTenantData,
  { rejectValue: string }
>("tenant/addTenant", async (tenantData, { rejectWithValue }) => {
  try {
    const data = await apiAddTenant(tenantData);
    return data;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi thêm người ở!");
  }
});

const updateTenant = createAsyncThunk<Tenant, Tenant, { rejectValue: string }>(
  "tenant/updateTenant",
  async (tenantData, { rejectWithValue }) => {
    try {
      const data = await apiUpdateTenant(tenantData);
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi cập nhật người ở!");
    }
  }
);

const deleteTenant = createAsyncThunk<number, number, { rejectValue: string }>(
  "tenant/deleteTenant",
  async (tenantId, { rejectWithValue }) => {
    try {
      await apiDeleteTenant(tenantId);
      return tenantId;
    } catch (error) {
      console.log(error);
      return rejectWithValue("Lỗi xoá người ở!");
    }
  }
);

export const moveOutTenant = createAsyncThunk<
  { id: number; leftAt: string },
  { id: number; leftAt: string },
  { rejectValue: string }
>("tenant/moveOut", async ({ id, leftAt }, { rejectWithValue }) => {
  try {
    await apiMoveOutTenant(id, leftAt);
    return { id, leftAt };
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi cập nhật trạng thái rời đi");
  }
});

const tenantSlice = createSlice({
  name: "tenant",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTenants.fulfilled, (state, action) => {
        state.tenants = action.payload;
        state.loadingStatus = "succeeded";
      })
      .addCase(addTenant.fulfilled, (state, action) => {
        state.tenants.push(action.payload);
        state.loadingStatus = "succeeded";
      })
      .addCase(updateTenant.fulfilled, (state, action) => {
        const index = state.tenants.findIndex(
          (t) => t.id === action.payload.id
        );
        if (index !== -1) {
          state.tenants[index] = action.payload;
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(deleteTenant.fulfilled, (state, action) => {
        state.tenants = state.tenants.filter((t) => t.id !== action.payload);
        state.loadingStatus = "succeeded";
      })
      .addCase(moveOutTenant.fulfilled, (state, action) => {
        const { id, leftAt } = action.payload;
        const tenant = state.tenants.find((t) => t.id === id);
        if (tenant) {
          tenant.status = "moved";
          tenant.leftAt = leftAt;
        }
        state.loadingStatus = "succeeded";
      })
      .addMatcher(
        (action) =>
          action.type.endsWith("/pending") && action.type.startsWith("tenant/"),
        (state) => {
          state.loadingStatus = "loading";
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.endsWith("/rejected") &&
          action.type.startsWith("tenant/"),
        (state, action) => {
          state.loadingStatus = "failed";
          state.error = action.type as string;
        }
      );
  },
});

export { fetchTenants, updateTenant, deleteTenant, addTenant };
export default tenantSlice.reducer;
