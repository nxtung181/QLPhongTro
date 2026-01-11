import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  Contract,
  ContractRequest,
  ContractState,
  EditContractRequest,
} from "./Contract";
import {
  apiFetchContracts,
  apiAddContract,
  apiUpdateContract,
  apiDeleteContract,
  apiTerminateContract,
  apiRenewContract,
  apiGetContractPdf,
} from "./contractApi";
import { mapRequestToContract } from "../../utils/mapData";
import type { RejectValue } from "../../utils/type";

const initialState: ContractState = {
  contracts: [],
  loadingStatus: "idle",
  error: null,
};
const fetchContracts = createAsyncThunk<
  Contract[],
  number,
  { rejectValue: string }
>("contract/fetchContracts", async (apartmentId, { rejectWithValue }) => {
  try {
    const response = await apiFetchContracts(apartmentId);
    return response ?? [];
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi lấy danh sách hợp đồng!");
  }
});

const addContract = createAsyncThunk<
  Contract,
  ContractRequest,
  { rejectValue: string }
>("contract/addContract", async (newContract, { rejectWithValue }) => {
  try {
    const response = await apiAddContract(newContract);
    const { id, mainTenantId } = response;
    const created = mapRequestToContract(
      id,
      newContract,
      mainTenantId
    ) as Contract;
    return created;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi tạo hợp đồng.");
  }
});

const updateContract = createAsyncThunk<
  Contract,
  EditContractRequest,
  { rejectValue: string }
>("contract/updateContract", async (updateContract, { rejectWithValue }) => {
  try {
    const response = await apiUpdateContract(updateContract);
    const updated: Contract = {
      id: updateContract.id,
      roomId: updateContract.roomId,
      roomName: updateContract.roomName ?? "",
      tenantId:
        (updateContract.representative as any).tenantId ??
        updateContract.mainTenantId,
      tenantName: updateContract.representative.name,
      tenantPhone: updateContract.representative.phone,
      tenantCitizenId: updateContract.representative.citizenId,
      startDate: updateContract.startDate,
      endDate: updateContract.endDate,
      rentPeriod: updateContract.rentPeriod,
      rentalPrice: updateContract.rentalPrice,
      deposit: updateContract.deposit,
      contractType: updateContract.contractType,
      services: updateContract.services as any,
      status: updateContract.status as any,
      note: updateContract.note,
    };
    return updated;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi cập nhật hợp đồng.");
  }
});

const deleteContract = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("contract/deleteContract", async (contractId, { rejectWithValue }) => {
  try {
    await apiDeleteContract(contractId);
    return contractId;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi xoá hợp đồng.");
  }
});

const terminateContract = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("contract/terminateContract", async (contractId, { rejectWithValue }) => {
  try {
    await apiTerminateContract(contractId);
    return contractId;
  } catch (error) {
    console.log(error);
    return rejectWithValue("Lỗi kết thúc hợp đồng.");
  }
});

const renewContract = createAsyncThunk<
  { id: number; startDate: string; endDate: string },
  number,
  { rejectValue: string }
>("contract/renewContract", async (contractId, { rejectWithValue }) => {
  try {
    const response = await apiRenewContract(contractId);
    const contractData = response.data;

    if (!contractData) {
      return rejectWithValue("Không nhận được dữ liệu gia hạn từ server");
    }
    return {
      id: contractData.id,
      startDate: contractData.startDate,
      endDate: contractData.endDate,
    };
  } catch (error: any) {
    return rejectWithValue(error.message as string);
  }
});

const getContractPdf = createAsyncThunk<string, number, RejectValue>(
  "contract/getContractPdf",
  async (contractId, { rejectWithValue }) => {
    try {
      const base64String = await apiGetContractPdf(contractId);
      return base64String;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const contractSlice = createSlice({
  name: "contract",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchContracts.pending, (state) => {
        state.loadingStatus = "loading";
        state.error = null;
      })
      .addCase(
        fetchContracts.fulfilled,
        (state, action: PayloadAction<Contract[]>) => {
          state.loadingStatus = "succeeded";
          state.contracts = action.payload;
        }
      )
      .addCase(fetchContracts.rejected, (state, action) => {
        state.loadingStatus = "failed";
        state.error = action.payload as string;
      })
      .addCase(addContract.fulfilled, (state, action) => {
        state.contracts.push(action.payload);
        state.loadingStatus = "succeeded";
      })

      .addCase(updateContract.fulfilled, (state, action) => {
        const updatedContract = action.payload;
        const index = state.contracts.findIndex(
          (c) => c.id === updatedContract.id
        );
        if (index !== -1) {
          state.contracts[index] = updatedContract;
        } else {
          state.contracts.push(updatedContract);
        }
        state.loadingStatus = "succeeded";
      })

      .addCase(deleteContract.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.contracts = state.contracts.filter((c) => c.id !== deletedId);
        state.loadingStatus = "succeeded";
      })

      .addCase(terminateContract.fulfilled, (state, action) => {
        const id = action.payload;
        const contract = state.contracts.find((c) => c.id === id);
        if (contract) {
          contract.status = "expired";
        }
        state.loadingStatus = "succeeded";
      })

      .addCase(renewContract.fulfilled, (state, action) => {
        const { id, startDate, endDate } = action.payload;
        const contract = state.contracts.find((c) => c.id === id);
        if (contract) {
          contract.startDate = startDate;
          contract.endDate = endDate;
          contract.status = "active";
        }
        state.loadingStatus = "succeeded";
      })
      .addCase(renewContract.rejected, (state) => {
        state.loadingStatus = "succeeded";
      })

      .addMatcher(
        (action) =>
          action.type.endsWith("/pending") &&
          action.type.startsWith("contract/") &&
          !action.type.includes("getContractPdf"),
        (state) => {
          state.loadingStatus = "loading";
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.endsWith("/rejected") &&
          action.type.startsWith("contract/") &&
          !action.type.includes("renewContract"),
        (state) => {
          state.loadingStatus = "failed";
          state.error = "Đã có lỗi xảy ra khi xử lý hợp đồng";
        }
      );
  },
});

export {
  fetchContracts,
  addContract,
  updateContract,
  deleteContract,
  terminateContract,
  renewContract,
  getContractPdf,
};
export default contractSlice.reducer;
