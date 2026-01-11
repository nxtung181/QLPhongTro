import { showToast } from "../features/ui/uiSlice";
import { useAppDispatch } from "./hooks";

export const useToast = () => {
  const dispatch = useAppDispatch();

  const show = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "info"
  ) => {
    dispatch(showToast({ message, type }));
  };

  return { show };
};
