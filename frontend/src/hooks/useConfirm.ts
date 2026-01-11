import { showConfirm } from "../features/ui/uiSlice";
import { useAppDispatch, useAppStore } from "./hooks";

export const useConfirm = () => {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const show = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      dispatch(showConfirm({ message }));

      const unsubscribe = store.subscribe(() => {
        const confirmState = store.getState().ui.confirm;

        if (confirmState.isConfirmed !== null) {
          resolve(confirmState.isConfirmed);

          unsubscribe();
        }
      });
    });
  };

  return { show };
};
