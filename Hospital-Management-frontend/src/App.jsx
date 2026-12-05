
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Home from "./pages/home/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

import PatientDashboard from "./pages/patient/PatientDashboard";
import BookAppointment from "./pages/patient/appointments/BookAppointment";
import PatientProfile from "./pages/patient/profile/PatientProfile";
import MedicalRecords from "./pages/patient/medical-records/MedicalRecords";
import MedicalHistory from "./pages/patient/medical-history/MedicalHistory";
import Prescriptions from "./pages/patient/prescriptions/Prescriptions";
import Notifications from "./pages/patient/notifications/Notifications";

import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorNotifications from "./pages/doctor/DoctorNotifications";
import DoctorAppointments from "./pages/doctor/appointments/DoctorAppointments";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import DoctorPatientDetails from "./pages/doctor/DoctorPatientDetails";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorAvailability from "./pages/doctor/DoctorAvailability";

import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
import DoctorManagement from "./pages/admin/doctors/DoctorManagement";
import PatientManagement from "./pages/admin/patients/PatientManagement";
import UserManagement from "./pages/admin/users/UserManagement";
import AppointmentManagement from "./pages/admin/appointments/AppointmentManagement";

// Redirect users according to their role
const getDashboardPath = (role) => {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "DOCTOR":
      return "/doctor/dashboard";
    case "PATIENT":
      return "/";
    default:
      return "/login";
  }
};

// Protect dashboard routes
const ProtectedRoute = ({ allowedRole, children }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return children;
};

// Login route
const LoginRoute = () => {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Login />;
};

// Registration route
const RegisterRoute = () => {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Register />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<LoginRoute />} />

        <Route path="/register" element={<RegisterRoute />} />

        {/* Forgot Password Route - Public */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/doctors"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <DoctorManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/patients"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <PatientManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <UserManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/appointments"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AppointmentManagement />
            </ProtectedRoute>
          }
        />

        {/* Doctor Routes */}
        <Route
          path="/doctor/dashboard"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/appointments"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorAppointments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/patients"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorPatients />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/patients/:patientId"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorPatientDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/profile"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/availability"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorAvailability />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/notifications"
          element={
            <ProtectedRoute allowedRole="DOCTOR">
              <DoctorNotifications />
            </ProtectedRoute>
          }
        />

        {/* Patient Routes */}
        <Route
          path="/patient/dashboard"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <PatientDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/book-appointment"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <BookAppointment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/profile"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <PatientProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/medical-records"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <MedicalRecords />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/medical-history"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <MedicalHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/prescriptions"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <Prescriptions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/notifications"
          element={
            <ProtectedRoute allowedRole="PATIENT">
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* Invalid Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
