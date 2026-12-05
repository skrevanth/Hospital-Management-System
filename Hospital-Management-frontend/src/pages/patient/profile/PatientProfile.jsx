import React, { useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    Droplet,
    Calendar,
    Edit,
    Save,
    X,
    ArrowLeft
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import "./PatientProfile.css";

const PatientProfile = () => {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        patientId: "",
        name: "",
        email: "",
        phone: "",
        age: "",
        gender: "",
        bloodGroup: "",
        address: ""
    });

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch patient profile
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/patients/profile");
            setProfile(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load patient profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Update patient profile
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const updateData = {
                age: Number(profile.age),
                gender: profile.gender,
                bloodGroup: profile.bloodGroup,
                address: profile.address
            };

            const response = await api.put(
                "/patients/profile",
                updateData
            );

            setProfile(response.data);
            setEditing(false);
            setSuccess("Profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update patient profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // Cancel editing and reload the saved profile
    const handleCancel = () => {
        setEditing(false);
        setError("");
        setSuccess("");
        fetchProfile();
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    if (error && !profile.patientId) {
        return (
            <div className="profile-error">
                <p>{error}</p>
                <button onClick={fetchProfile}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="patient-profile-page">

            {/* Page heading */}
            <div className="profile-header">
                <div className="profile-title">
                    <h1>My Profile</h1>
                    <p>Manage your personal information</p>
                </div>
            </div>

            {/* Back and edit actions */}
            <div className="profile-toolbar">
                <button
                    type="button"
                    className="back-dashboard-btn"
                    onClick={() => navigate("/patient/")}
                >
                    <ArrowLeft size={19} />
                    <span>Back</span>
                </button>

                {!editing && (
                    <button
                        type="button"
                        className="edit-profile-btn"
                        onClick={() => {
                            setSuccess("");
                            setEditing(true);
                        }}
                    >
                        <Edit size={17} />
                        Edit Profile
                    </button>
                )}
            </div>

            {error && (
                <div className="profile-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="profile-alert success">
                    {success}
                </div>
            )}

            <div className="profile-card">

                <div className="profile-card-header">
                    <div className="profile-avatar">
                        <UserRound size={42} />
                    </div>

                    <div>
                        <h2>{profile.name}</h2>
                        <p>Patient ID: {profile.patientId}</p>
                    </div>
                </div>

                <form onSubmit={handleUpdate}>

                    <h3>Personal Information</h3>

                    <div className="profile-grid">

                        <div className="profile-field">
                            <label>Full Name</label>
                            <div className="profile-input-wrapper">
                                <UserRound size={18} />
                                <input
                                    value={profile.name}
                                    disabled
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="profile-field">
                            <label>Email Address</label>
                            <div className="profile-input-wrapper">
                                <Mail size={18} />
                                <input
                                    value={profile.email}
                                    disabled
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="profile-field">
                            <label>Phone Number</label>
                            <div className="profile-input-wrapper">
                                <Phone size={18} />
                                <input
                                    value={profile.phone}
                                    disabled
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="profile-field">
                            <label>Age</label>
                            <div className="profile-input-wrapper">
                                <Calendar size={18} />
                                <input
                                    type="number"
                                    name="age"
                                    value={profile.age}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    min="0"
                                    max="150"
                                    required
                                />
                            </div>
                        </div>

                        <div className="profile-field">
                            <label>Gender</label>
                            <select
                                name="gender"
                                value={profile.gender}
                                onChange={handleChange}
                                disabled={!editing}
                                required
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="profile-field">
                            <label>Blood Group</label>
                            <div className="profile-input-wrapper">
                                <Droplet size={18} />
                                <select
                                    name="bloodGroup"
                                    value={profile.bloodGroup || ""}
                                    onChange={handleChange}
                                    disabled={!editing}
                                >
                                    <option value="">Select Blood Group</option>
                                    {[
                                        "A+", "A-", "B+", "B-",
                                        "O+", "O-", "AB+", "AB-"
                                    ].map((group) => (
                                        <option key={group} value={group}>
                                            {group}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="profile-field full-width">
                            <label>Address</label>
                            <div className="profile-input-wrapper">
                                <MapPin size={18} />
                                <textarea
                                    name="address"
                                    value={profile.address || ""}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    rows="3"
                                />
                            </div>
                        </div>

                    </div>

                    {editing && (
                        <div className="profile-actions">

                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                <X size={17} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-btn"
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                        </div>
                    )}

                </form>
            </div>
        </div>
    );
};

export default PatientProfile;
