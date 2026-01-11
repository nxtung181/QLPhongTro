import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage/session";

import userReducer from "../features/user/userSlice";
import apartmentReducer from "../features/apartment/apartmentSlice";
import roomReducer from "../features/room/roomSlice";
import tenantReducer from "../features/tenant/tenantSlice";
import contractReducer from "../features/contract/contractSlice";
import serviceReducer from "../features/service/serviceSlice";
import uiReducer from "../features/ui/uiSlice";
import billReducer from "../features/bill/billSlice";
import utilityReadingReducer from "../features/utilityReading/utilityReadingSlice";
import residentReducer from "../features/resident/residentSlice";
import issueReducer from "../features/issue/issueSlice";
import systemReducer from "../features/system/systemSlice";

const persistConfig = {
  key: "root",
  storage: storage,
  whitelist: ["user", "apartment"],
};

const rootReducer = combineReducers({
  user: userReducer,
  apartment: apartmentReducer,
  room: roomReducer,
  tenant: tenantReducer,
  contract: contractReducer,
  service: serviceReducer,
  ui: uiReducer,
  bill: billReducer,
  utilityReading: utilityReadingReducer,
  resident: residentReducer,
  issue: issueReducer,
  system: systemReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
