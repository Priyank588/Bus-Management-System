import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/Common/ProtectedRoute";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import ManageBuses from "./pages/ManageBuses";
import ManageDrivers from "./pages/ManageDrivers";
import ManageRoutes from "./pages/ManageRoutes";
import LiveTracking from "./pages/LiveTracking";
import "./App.css";
import Navbar from "./components/Layout/Navbar";

function App() {
  // We need to use a wrapper component to access location inside Router
  const AppRoutes = () => {
    const location = useLocation();
    const showNavbar = location.pathname !== "/login";

    return (
      <>
        {showNavbar && <Navbar />}
        <Routes>
          <Route path="/login" element={<Login />} />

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

          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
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
