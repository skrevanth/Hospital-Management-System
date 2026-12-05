
import api from "./api";

const doctorService = {

    // Get logged-in doctor's ID
    getDoctorId: async () => {
        const response = await api.get("/doctor/dashboard/me/doctor-id");
        return response.data;
    },

    // Get doctor dashboard statistics
    getDashboard: async (doctorId) => {
        const response = await api.get(`/doctor/dashboard/${doctorId}`);
        return response.data;
    },

    // Get doctor's appointments
    getAppointments: async (doctorId) => {
        const response = await api.get(
            `/doctor/dashboard/${doctorId}/appointments`
        );
        return response.data;
    }

};

export default doctorService;
