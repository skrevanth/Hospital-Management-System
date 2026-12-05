
import api from "./api";

// Login
const login = async (credentials) => {
    const response = await api.post("/users/login", credentials);

    const { token, userId, role } = response.data;

    localStorage.setItem("token", token);
    localStorage.setItem("userId", userId);
    localStorage.setItem("role", role);

    return response.data;
};

// Register
const register = async (userData) => {
    const response = await api.post("/users/register", userData);
    return response.data;
};

// Logout
const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
};

// Get current user
const getCurrentUser = () => {
    return {
        token: localStorage.getItem("token"),
        userId: localStorage.getItem("userId"),
        role: localStorage.getItem("role")
    };
};

const authService = {
    login,
    register,
    logout,
    getCurrentUser
};

export default authService;
