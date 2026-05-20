import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Box } from "@mui/material";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/Common/ProtectedRoute";
import Login from "./pages/Login";
import Home from "./pages/Home";
import LoginAdmin from "./pages/LoginAdmin";
import LoginStudent from "./pages/LoginStudent";
import LoginDriver from "./pages/LoginDriver";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import ManageBuses from "./pages/ManageBuses";
import ManageDrivers from "./pages/ManageDrivers";
import ManageRoutes from "./pages/ManageRoutes";
import ManagePlaces from "./pages/ManagePlaces";
import LiveTracking from "./pages/LiveTracking";
import "./App.css";
import Navbar from "./components/Layout/Navbar";
import theme from "./theme/theme";

function App() {
  // We need to use a wrapper component to access location inside Router
  const AppRoutes = () => {
    // Always render the Navbar and add a top offset so page content isn't hidden
    // behind the fixed AppBar. The Box `mt` equals the AppBar height.
    return (
      <>
        <Navbar />
        <Box component="main" sx={{ mt: "64px", minHeight: 'calc(100vh - 64px)', bgcolor: 'background.default' }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login/admin" element={<LoginAdmin />} />
            <Route path="/login/student" element={<LoginStudent />} />
            <Route path="/login/driver" element={<LoginDriver />} />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/buses"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ManageBuses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/drivers"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ManageDrivers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/routes"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ManageRoutes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/places"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ManagePlaces />
                </ProtectedRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/tracking"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <LiveTracking />
                </ProtectedRoute>
              }
            />

            {/* Unified tracking page for all roles (shows all buses) */}
            <Route
              path="/tracking"
              element={
                <ProtectedRoute allowedRoles={["admin", "student", "driver"]}>
                  <LiveTracking />
                </ProtectedRoute>
              }
            />

            {/* Driver Routes */}
            <Route
              path="/driver/dashboard"
              element={
                <ProtectedRoute allowedRoles={["driver"]}>
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />

            {/* Common Routes */}
            <Route
              path="/tracking/:busId"
              element={
                <ProtectedRoute allowedRoles={["admin", "student", "driver"]}>
                  <LiveTracking />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to="/home" />} />
          </Routes>
        </Box>
      </>
    );
  };

  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
