
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    UserRound,
    Mail,
    Phone,
    Stethoscope,
    BriefcaseBusiness,
    IndianRupee,
    Edit,
    Save,
    X,
    RefreshCw
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import doctorService from "../../services/doctorService";
import api from "../../services/api";
import "./DoctorProfile.css";

const DoctorProfile = () => {
    const navigate = useNavigate();

    const [doctorId, setDoctorId] = useState(null);
    const [profile, setProfile] = useState(null);
    const [formData, setFormData] = useState({
        specialization: "",
        experience: 0,
        consultationFee: ""
    });

    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchProfile = async (id) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/doctor/dashboard/${id}/profile`
            );

            setProfile(response.data);

            setFormData({
                specialization: response.data.specialization || "",
                experience: response.data.experience ?? 0,
                consultationFee: response.data.consultationFee ?? ""
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load doctor profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadDoctor = async () => {
            try {
                const id = await doctorService.getDoctorId();
                setDoctorId(id);
                await fetchProfile(id);
            } catch (err) {
                setError("Unable to identify doctor.");
                setLoading(false);
            }
        };

        loadDoctor();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = () => {
        setSuccess("");
        setError("");

        setFormData({
            specialization: profile.specialization || "",
            experience: profile.experience ?? 0,
            consultationFee: profile.consultationFee ?? ""
        });

        setEditing(true);
    };

    const handleCancel = () => {
        setEditing(false);
        setError("");

        setFormData({
            specialization: profile.specialization || "",
            experience: profile.experience ?? 0,
            consultationFee: profile.consultationFee ?? ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.specialization.trim()) {
            setError("Specialization is required.");
            return;
        }

        if (
            Number(formData.experience) < 0 ||
            Number(formData.experience) > 60
        ) {
            setError("Experience must be between 0 and 60 years.");
            return;
        }

        if (Number(formData.consultationFee) <= 0) {
            setError("Consultation fee must be greater than zero.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                specialization: formData.specialization.trim(),
                experience: Number(formData.experience),
                consultationFee: Number(formData.consultationFee)
            };

            await api.put(
                `/doctor/dashboard/${doctorId}/profile`,
                payload
            );

            await fetchProfile(doctorId);

            setEditing(false);
            setSuccess("Profile updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="doctor-profile-loading">
                <RefreshCw className="spin-icon" size={28} />
                <p>Loading profile...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="doctor-profile-page">
                <p className="profile-error">
                    {error || "Profile not found."}
                </p>
                <button onClick={() => navigate("/doctor/dashboard")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="doctor-profile-page">

            <div className="doctor-profile-header">
                <button
                    className="profile-back-btn"
                    onClick={() => navigate("/doctor/dashboard")}
                >
                    <ArrowLeft size={18} />
                    Dashboard
                </button>

                <div>
                    <h1>My Profile</h1>
                    <p>View and manage your professional information</p>
                </div>

                {!editing && (
                    <button
                        className="profile-edit-btn"
                        onClick={handleEdit}
                    >
                        <Edit size={17} />
                        Edit Profile
                    </button>
                )}
            </div>

            {error && <div className="profile-error">{error}</div>}
            {success && <div className="profile-success">{success}</div>}

            <div className="doctor-profile-card">

                <div className="doctor-profile-banner">
                    <div className="doctor-profile-avatar">
                        <UserRound size={42} />
                    </div>

                    <div>
                        <h2>{profile.name}</h2>
                        <p>{profile.specialization}</p>
                        <span>Doctor ID: #{profile.doctorId}</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="profile-section">
                        <h3>Personal Information</h3>

                        <div className="profile-info-grid">
                            <div className="profile-field">
                                <label>
                                    <UserRound size={17} />
                                    Full Name
                                </label>
                                <input value={profile.name || ""} readOnly />
                            </div>

                            <div className="profile-field">
                                <label>
                                    <Mail size={17} />
                                    Email Address
                                </label>
                                <input value={profile.email || ""} readOnly />
                            </div>

                            <div className="profile-field">
                                <label>
                                    <Phone size={17} />
                                    Phone Number
                                </label>
                                <input value={profile.phone || ""} readOnly />
                            </div>
                        </div>
                    </div>

                    <div className="profile-section">
                        <h3>Professional Information</h3>

                        <div className="profile-info-grid">
                            <div className="profile-field">
                                <label>
                                    <Stethoscope size={17} />
                                    Specialization
                                </label>
                                <input
                                    name="specialization"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                    readOnly={!editing}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>
                                    <BriefcaseBusiness size={17} />
                                    Experience (Years)
                                </label>
                                <input
                                    type="number"
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    readOnly={!editing}
                                    min="0"
                                    max="60"
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>
                                    <IndianRupee size={17} />
                                    Consultation Fee (₹)
                                </label>
                                <input
                                    type="number"
                                    name="consultationFee"
                                    value={formData.consultationFee}
                                    onChange={handleChange}
                                    readOnly={!editing}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {editing && (
                        <div className="profile-form-actions">
                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                <X size={17} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="profile-save-btn"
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

export default DoctorProfile;
