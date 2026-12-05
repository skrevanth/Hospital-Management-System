
import { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [userId, setUserId] = useState(
        () => localStorage.getItem("userId")
    );

    const [role, setRole] = useState(
        () => localStorage.getItem("role")
    );

    // Login
    const login = async (credentials) => {

        const data = await authService.login(credentials);

        setToken(data.token);
        setUserId(String(data.userId));
        setRole(data.role);

        return data;
    };

    // Logout
    const logout = () => {

        authService.logout();

        setToken(null);
        setUserId(null);
        setRole(null);
    };

    const value = {
        token,
        userId,
        role,
        isAuthenticated: !!token,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    return useContext(AuthContext);
};

