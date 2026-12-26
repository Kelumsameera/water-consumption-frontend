import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import LiveProvider from "./live/LiveProvider";

import HomePage from "./pages/HomePage";
import ProfessionalDashboard from "./pages/professionalDashboardPage";
import WaterDashboard from "./pages/waterDashboardPage";
import PressurGuageHomePage from "./pages/pressurGuageHomePage";
import PressureChart from "./pages/PressureChart";
import WaterChart from "./pages/WaterChart";
import ChillerPage from "./pages/ChillerPage";
import AlertsPage from "./pages/AlertsPage";
import ReportsPage from "./pages/ReportsPage";
import HistoryChart from "./pages/HistoryChart";
import PressureDatabase from "./pages/PressureDatabase";
import WaterTankDatabase from "./pages/WaterTankDatabase";

export default function App() {
  return (
    <LiveProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<ProfessionalDashboard />} />
          <Route path="/water" element={<WaterDashboard />} />
          <Route path="/pressure" element={<PressurGuageHomePage />} />
          <Route path="/chiller" element={<ChillerPage />} />
          <Route path="/chart" element={<PressureChart />} />
          <Route path="/waterchart" element={<WaterChart />} />
          <Route path="/history" element={<HistoryChart />} />
          <Route path="/database" element={<PressureDatabase />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/waterdb" element={<WaterTankDatabase />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </LiveProvider>
  );
}
