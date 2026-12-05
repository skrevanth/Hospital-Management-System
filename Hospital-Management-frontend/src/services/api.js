
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
    headers: {
        "Content-Type": "application/json"
    }
});

// Attach JWT token to protected requests
api.interceptors.request.use(
    (config) => {
        const publicEndpoints = [
            "/users/login",
            "/users/register",
            "/users/register-doctor",
            "/users/forgot-password/check-email",
            "/users/forgot-password/reset"
        ];

        const isPublicEndpoint = publicEndpoints.includes(config.url);

        if (!isPublicEndpoint) {
            const token = localStorage.getItem("token");

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired or invalid JWT
api.interceptors.response.use(
    (response) => response,
    (error) => {

        const publicEndpoints = [
            "/users/login",
            "/users/register",
            "/users/register-doctor",
            "/users/forgot-password/check-email",
            "/users/forgot-password/reset"
        ];

        const requestUrl = error.config?.url;
        const isPublicEndpoint = publicEndpoints.includes(requestUrl);

        if (error.response?.status === 401 && !isPublicEndpoint) {

            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("role");

            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

// Check whether email is registered
export const checkForgotPasswordEmail = (email) => {
    return api.post("/users/forgot-password/check-email", {
        email
    });
};

// Reset password
export const resetForgotPassword = (email, newPassword) => {
    return api.put("/users/forgot-password/reset", {
        email,
        newPassword
    });
};

export default api;
