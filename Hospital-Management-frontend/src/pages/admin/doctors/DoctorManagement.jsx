
import { useEffect, useState } from "react";

import {
    Search,
    Stethoscope,
    Users,
    RefreshCw,
    Plus,
    X,
    Save
} from "lucide-react";

import api from "../../../services/api";
import AdminLayout from "../layout/AdminLayout";

import "./DoctorManagement.css";

const DoctorManagement = () => {

    const [doctors, setDoctors] = useState([]);
    const [users, setUsers] = useState([]);

    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [formData, setFormData] = useState({
        userId: "",
        specialization: "",
        experience: "",
        consultationFee: ""
    });

    // Fetch doctors
    const fetchDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/doctors");
            const sortedDoctors = (response.data || []).sort(
                (a, b) => a.doctorId - b.doctorId
            );

            setDoctors(sortedDoctors);

        } catch (err) {
            console.error("Error fetching doctors:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load doctors. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // Fetch users eligible for doctor registration

    const fetchDoctorUsers = async () => {
        try {
            setFormError("");

            const [usersResponse, doctorsResponse] = await Promise.all([
                api.get("/users/getUsers"),
                api.get("/doctors")
            ]);

            const allUsers = usersResponse.data || [];
            const existingDoctors = doctorsResponse.data || [];
            console.log("ALL USERS:", allUsers);
            console.log("EXISTING DOCTORS:", existingDoctors);

            const existingUserIds = existingDoctors.map(
                (doctor) => Number(doctor.userId)
            );

            const availableDoctorUsers = allUsers.filter(
                (user) =>
                    user.role === "DOCTOR" &&
                    !existingUserIds.includes(Number(user.id))
            );

            setUsers(availableDoctorUsers);

        } catch (err) {
            console.error("Error fetching doctor users:", err);

            setFormError(
                err.response?.data?.message ||
                "Unable to load available doctor users."
            );
        }
    };


    useEffect(() => {
        fetchDoctors();
    }, []);

    // Open Add Doctor form
    const handleOpenForm = () => {
        setFormError("");
        setSuccessMessage("");
        setFormData({
            userId: "",
            specialization: "",
            experience: "",
            consultationFee: ""
        });

        setShowForm(true);
        fetchDoctorUsers();
    };

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Submit Add Doctor form
    const handleSubmit = async (e) => {
        e.preventDefault();

        setFormError("");
        setSuccessMessage("");

        if (!formData.userId) {
            setFormError("Please select a doctor user.");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                userId: Number(formData.userId),
                specialization: formData.specialization.trim(),
                experience: Number(formData.experience),
                consultationFee: Number(formData.consultationFee)
            };

            await api.post("/doctors", payload);

            setSuccessMessage("Doctor added successfully!");

            setFormData({
                userId: "",
                specialization: "",
                experience: "",
                consultationFee: ""
            });

            setShowForm(false);

            await fetchDoctors();

        } catch (err) {
            console.error("Error adding doctor:", err);

            setFormError(
                err.response?.data?.message ||
                "Unable to add doctor. Please check the details."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // Search and specialization filters
    const filteredDoctors = doctors.filter((doctor) => {

        const matchesSearch =
            doctor.name?.toLowerCase().includes(search.toLowerCase()) ||
            doctor.email?.toLowerCase().includes(search.toLowerCase());

        const matchesSpecialization =
            specialization === "" ||
            doctor.specialization?.toLowerCase() ===
            specialization.toLowerCase();

        return matchesSearch && matchesSpecialization;
    });

    const specializations = [
        ...new Set(
            doctors
                .map((doctor) => doctor.specialization)
                .filter(Boolean)
        )
    ];

    return (
        <AdminLayout
            title="Doctor Management"
            subtitle="View and manage registered doctors."
            actions={
                <div className="admin-doctor-header-actions">

                    <button
                        className="admin-doctor-refresh-btn"
                        onClick={fetchDoctors}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className="admin-doctor-add-btn"
                        onClick={handleOpenForm}
                    >
                        <Plus size={17} />
                        Add Doctor
                    </button>

                </div>
            }
        >

            {/* Success Message */}
            {successMessage && (
                <div className="admin-doctor-success">
                    {successMessage}
                </div>
            )}

            {/* Add Doctor Form */}
            {showForm && (

                <div className="admin-doctor-form-card">

                    <div className="admin-doctor-form-header">
                        <div>
                            <h2>Add New Doctor</h2>
                            <p>Enter the doctor's professional details.</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="admin-doctor-close-btn"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-doctor-form-grid">

                            <div className="admin-doctor-form-group">
                                <label>Select Doctor User</label>

                                <select
                                    name="userId"
                                    value={formData.userId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select a doctor
                                    </option>

                                    {users.map((user) => (
                                        <option
                                            key={user.id}
                                            value={user.id}
                                        >
                                            {user.name} ({user.email})
                                        </option>
                                    ))}
                                </select>

                                {users.length === 0 && (
                                    <small>
                                        No eligible doctor users found.
                                    </small>
                                )}
                            </div>

                            <div className="admin-doctor-form-group">
                                <label>Specialization</label>

                                <input
                                    type="text"
                                    name="specialization"
                                    placeholder="Example: Cardiologist"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="admin-doctor-form-group">
                                <label>Experience (Years)</label>

                                <input
                                    type="number"
                                    name="experience"
                                    placeholder="Example: 5"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    min="0"
                                    max="60"
                                    required
                                />
                            </div>

                            <div className="admin-doctor-form-group">
                                <label>Consultation Fee (₹)</label>

                                <input
                                    type="number"
                                    name="consultationFee"
                                    placeholder="Example: 500"
                                    value={formData.consultationFee}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                        </div>

                        {formError && (
                            <div className="admin-doctor-error">
                                {formError}
                            </div>
                        )}

                        <div className="admin-doctor-form-actions">

                            <button
                                type="button"
                                className="admin-doctor-cancel-btn"
                                onClick={() => setShowForm(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="admin-doctor-submit-btn"
                                disabled={submitting || users.length === 0}
                            >
                                <Save size={17} />
                                {submitting ? "Saving..." : "Save Doctor"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* Doctor Summary */}
            <div className="admin-doctor-summary">

                <div className="admin-doctor-summary-icon">
                    <Stethoscope size={25} />
                </div>

                <div>
                    <p>Total Doctors</p>
                    <h2>{doctors.length}</h2>
                </div>

            </div>

            {/* Doctor List */}
            <div className="admin-doctor-content">

                <div className="admin-doctor-toolbar">

                    <div className="admin-doctor-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by doctor name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={specialization}
                        onChange={(e) =>
                            setSpecialization(e.target.value)
                        }
                    >
                        <option value="">All Specializations</option>

                        {specializations.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                </div>

                {loading ? (

                    <div className="admin-doctor-message">
                        Loading doctors...
                    </div>

                ) : error ? (

                    <div className="admin-doctor-error">
                        {error}

                        <button onClick={fetchDoctors}>
                            Try Again
                        </button>
                    </div>

                ) : filteredDoctors.length === 0 ? (

                    <div className="admin-doctor-empty">
                        <Users size={40} />
                        <h3>No doctors found</h3>
                        <p>Try changing your search or filter.</p>
                    </div>

                ) : (

                    <div className="admin-doctor-table-wrapper">

                        <table className="admin-doctor-table">

                            <thead>
                                <tr>
                                    <th>Doctor</th>
                                    <th>Specialization</th>
                                    <th>Experience</th>
                                    <th>Consultation Fee</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredDoctors.map((doctor) => (

                                    <tr key={doctor.doctorId}>

                                        <td>
                                            <div className="admin-doctor-name">

                                                <div className="admin-doctor-avatar">
                                                    {doctor.name?.charAt(0)?.toUpperCase()}
                                                </div>

                                                <div>
                                                    <strong>{doctor.name}</strong>
                                                    <span>{doctor.email}</span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>{doctor.specialization}</td>

                                        <td>
                                            {doctor.experience} years
                                        </td>

                                        <td>
                                            ₹{doctor.consultationFee}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </AdminLayout>
    );
};

export default DoctorManagement;
