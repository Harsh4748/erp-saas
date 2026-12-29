import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import { useMemo, useState, createContext } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import UserManagement from "./pages/UserManagement";
import Analytics from "./pages/Analytics";
import Audit from "./pages/Audit";
import BillingPage from "./pages/BillingPage";
import LandingPage from "./pages/LandingPage";
import PlansPage from "./pages/PlansPage";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import ModulesPage from "./pages/ModulesPage";
import CreateModule from "./pages/CreateModule";
import ModulePage from "./pages/ModulePage";
import ReportsPage from "./pages/ReportsPage";
import TemplatesPage from "./pages/TemplatesPage";
import Activity from "./pages/Activity";
import SettingsPage from "./pages/SettingsPage";
import Forbidden from "./pages/Forbidden";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import DocumentationPage from "./pages/DocumentationPage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";
import ServerError from "./pages/ServerError";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { getUser } from "./services/auth";

export const ColorModeContext = createContext();

function App() {
  const [mode, setMode] = useState(
    localStorage.getItem("theme") || "light"
  );

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prev) => {
          const newMode = prev === "light" ? "dark" : "light";
          localStorage.setItem("theme", newMode);
          return newMode;
        });
      }
    }),
    []
  );

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode
        }
      }),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <BrowserRouter>
          <Routes>
            {/* 🔐 Public Routes (No Navbar/Layout) */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* 🏠 Initial Redirect */}
            <Route path="/" element={<LandingPage />} />

            {/* 👑 Admin Routes (Inside Layout) */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Layout><AdminDashboard /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Layout><UserManagement /></Layout>
                </ProtectedRoute>
              }
            />

            {/* 👤 User Routes (Inside Layout) */}
            <Route
              path="/analytics"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Layout><Analytics /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/audit"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Layout><Audit /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin"
              element={
                <ProtectedRoute allowedRoles={["superadmin"]}>
                  <Layout><SuperAdminDashboard /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/modules"
              element={
                <ProtectedRoute>
                  <Layout><ModulesPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/modules/new"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <CreateModule />
                </ProtectedRoute>
              }
            />
            <Route
              path="/modules/:id"
              element={
                <ProtectedRoute>
                  <ModulePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates"
              element={
                <ProtectedRoute>
                  <Layout><TemplatesPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/activity"
              element={
                <ProtectedRoute>
                  <Layout><Activity /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout><SettingsPage /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/user/dashboard"
              element={
                <ProtectedRoute allowedRoles={["user", "admin"]}>
                  <Layout><UserDashboard /></Layout>
                </ProtectedRoute>
              }
            />

            {/* 🔄 Unified Dashboard Redirect */}
            <Route
              path="/plans"
              element={
                <ProtectedRoute>
                  <Layout><PlansPage /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/billing"
              element={
                <ProtectedRoute>
                  <Layout><BillingPage /></Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  {(() => {
                    const user = getUser() || {};
                    if (user.role === "superadmin") return <Navigate to="/superadmin" replace />;
                    if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
                    return <Navigate to="/user/dashboard" replace />;
                  })()}
                </ProtectedRoute>
              }
            />

            <Route path="/403" element={<Forbidden />} />

            <Route path="/privacy" element={<Layout><PrivacyPage /></Layout>} />
            <Route path="/terms" element={<Layout><TermsPage /></Layout>} />
            <Route path="/documentation" element={<Layout><DocumentationPage /></Layout>} />
            <Route path="/contact" element={<Layout><ContactPage /></Layout>} />

            <Route path="/500" element={<ServerError />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
