import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { store } from "./config/store.ts";
import { PersistGate } from "redux-persist/integration/react";
import { persistor } from "./config/store.ts";
import { SocketProvider } from "./context/SocketContext.tsx";

createRoot(document.getElementById("root")!).render(
  // <StrictMode>
  <Provider store={store}>
    <SocketProvider>
      <PersistGate loading={null} persistor={persistor}>
        <App />
      </PersistGate>
    </SocketProvider>
  </Provider>
  // </StrictMode>
);
