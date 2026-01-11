import React, { useEffect, type JSX } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./hooks/hooks";
import LoginPage from "./page/auth/LoginPage";
import RegisterPage from "./page/auth/RegisterPage";
import ForgotPasswordPage from "./page/auth/ForgotPasswordPage";
import NotFoundPage from "./page/NotFoundPage";
import ApartmentPage from "./page/apartment/ApartmentPage";
import RoomPage from "./page/room/RoomPage";
import TenantPage from "./page/tenant/TenantPage";
import ContractPage from "./page/contract/ContractPage";
import ServicePage from "./page/service/ServicePage";
import BillPage from "./page/bill/BillPage";
import UtilityPage from "./page/utility/UtilityPage";
import VehiclePage from "./page/vehicle/VehiclePage";
import IssuePage from "./page/issue/IssuePage";
import CashFlowPage from "./page/cash-flow/CashFlowPage";
import StatisticPage from "./page/statistics/DashboardPage";
import SettingsPage from "./page/setting/SettingsPage";
import AssetPage from "./page/asset/AssetPage";
import ResidentPage from "./page/resident/ResidentPage";
import Toast from "./components/common/Toast";
import ConfirmModal from "./components/common/ConfirmModal";
import {
  fetchApartments,
  selectApartment,
} from "./features/apartment/apartmentSlice";
import { fetchSystemStatus } from "./features/system/systemSlice";

import BillDetail from "./page/resident/BillDetail";

interface Props {
  allowedRoles?: string[];
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<Props> = ({ allowedRoles, children }) => {
  const { isLoggedIn, user } = useAppSelector((state) => state.user);

  const userRoles = user.roles?.map((r) => r.name) || [];

  if (!isLoggedIn || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.some((r) => userRoles.includes(r))) {
    if (userRoles.includes("landlord") || userRoles.includes("admin")) {
      return <Navigate to="/admin/homepage" replace />;
    }

    if (userRoles.includes("tenant")) {
      return <Navigate to="/tenant/homepage" replace />;
    }
    return <Navigate to="/404" replace />;
  }

  return <>{children}</>;
};

const RegisterGuard: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { initialized } = useAppSelector((state) => state.system);

  if (initialized === null) return null;

  if (initialized) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default function App() {
  const dispatch = useAppDispatch();
  const { isLoggedIn } = useAppSelector((state) => state.user);
  const { apartments } = useAppSelector((state) => state.apartment);

  const { initialized } = useAppSelector((state) => state.system);

  useEffect(() => {
    dispatch(fetchSystemStatus());
  }, [dispatch]);

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchApartments());
    }
  }, [dispatch, isLoggedIn]);
  useEffect(() => {
    const selectedApartmentId = localStorage.getItem("selectedApartmentId");

    if (selectedApartmentId && apartments.length > 0) {
      const exists = apartments.find(
        (a) => a.id === Number(selectedApartmentId)
      );

      if (exists) {
        dispatch(selectApartment(Number(selectedApartmentId)));
      } else {
        localStorage.removeItem("selectedApartmentId");
      }
    }
  }, [apartments, dispatch]);

  return (
    <Router>
      <Toast />
      <ConfirmModal />

      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/register"
          element={
            <RegisterGuard>
              <RegisterPage />
            </RegisterGuard>
          }
        />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route
          path="admin/statistics"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <StatisticPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/apartments"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <ApartmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/rooms"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <RoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/tenants"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <TenantPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/contracts"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <ContractPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/services"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <ServicePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/bills"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <BillPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/utility"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <UtilityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/issues"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <IssuePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/vehicles"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <VehiclePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/money"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <CashFlowPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/assets"
          element={
            <ProtectedRoute allowedRoles={["landlord", "admin"]}>
              <AssetPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tenant/homepage"
          element={
            <ProtectedRoute allowedRoles={["tenant", "landlord", "admin"]}>
              <ResidentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bill/:billId"
          element={
            <ProtectedRoute allowedRoles={["tenant", "landlord", "admin"]}>
              <BillDetail />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/admin/apartments" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
