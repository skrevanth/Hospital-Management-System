
import { Navigate } from "react-router-dom";
import authService from "../services/authService";

function ProtectedRoute({ children, allowedRole }) {

    const user = authService.getCurrentUser();

    // Check whether the user is logged in
    if (!user.token) {
        return <Navigate to="/login" replace />;
    }

    // Check whether the user has the required role
    if (user.role !== allowedRole) {
        switch (user.role) {
            case "ADMIN":
                return <Navigate to="/admin/dashboard" replace />;

            case "DOCTOR":
                return <Navigate to="/doctor/dashboard" replace />;

            case "PATIENT":
                return <Navigate to="/patient/dashboard" replace />;

            default:
                return <Navigate to="/login" replace />;
        }
    }

    return children;
}

export default ProtectedRoute;
