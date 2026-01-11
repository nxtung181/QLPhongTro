import { createSlice } from "@reduxjs/toolkit";
import { type PayloadAction } from "@reduxjs/toolkit";

interface ToastState {
  message: string;
  type: "success" | "error" | "info" | "warning" | null;
  visible: boolean;
}

interface ConfirmState {
  message: string;
  visible: boolean;
  isConfirmed: boolean | null;
}

interface UIState {
  toast: ToastState;
  confirm: ConfirmState;
}

const initialState: UIState = {
  toast: { message: "", type: null, visible: false },
  confirm: { message: "", visible: false, isConfirmed: null },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showToast: (
      state,
      action: PayloadAction<{
        message: string;
        type: "success" | "error" | "info";
      }>
    ) => {
      state.toast = { ...action.payload, visible: true };
    },
    hideToast: (state) => {
      state.toast.visible = false;
    },
    showConfirm: (state, action: PayloadAction<{ message: string }>) => {
      state.confirm.visible = true;
      state.confirm.message = action.payload.message;
      state.confirm.isConfirmed = null;
    },
    resolveConfirm: (state, action: PayloadAction<boolean>) => {
      state.confirm.visible = false;
      state.confirm.isConfirmed = action.payload;
    },
  },
});

export const { showToast, hideToast, showConfirm, resolveConfirm } =
  uiSlice.actions;

export default uiSlice.reducer;
