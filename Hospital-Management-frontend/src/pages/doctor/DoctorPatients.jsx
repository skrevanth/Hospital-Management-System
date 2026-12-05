
import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Search,
    Users,
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    Droplets,
    Eye,
    RefreshCw
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import doctorService from "../../services/doctorService";
import api from "../../services/api";
import "./DoctorPatients.css";

const DoctorPatients = () => {
    const navigate = useNavigate();

    const [doctorId, setDoctorId] = useState(null);
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPatients = async (id) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/doctor/dashboard/${id}/patients`
            );

            setPatients(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error("Error fetching patients:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load patients. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadPatients = async () => {
            try {
                const id = await doctorService.getDoctorId();

                setDoctorId(id);
                await fetchPatients(id);
            } catch (err) {
                console.error("Error getting doctor ID:", err);
                setError("Unable to identify the logged-in doctor.");
                setLoading(false);
            }
        };

        loadPatients();
    }, []);

    const filteredPatients = useMemo(() => {
        const value = search.toLowerCase().trim();

        if (!value) return patients;

        return patients.filter((patient) =>
            [
                patient.patientName,
                patient.email,
                patient.phone,
                patient.bloodGroup
            ].some((field) =>
                String(field || "").toLowerCase().includes(value)
            )
        );
    }, [patients, search]);

    return (
        <div className="doctor-patients-page">

            <div className="doctor-patients-header">
                <div className="doctor-patients-heading">
                    <button
                        className="doctor-patients-back"
                        onClick={() => navigate("/doctor/dashboard")}
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div>
                        <h1>My Patients</h1>
                        <p>View and manage your patients</p>
                    </div>
                </div>

                <button
                    className="doctor-patients-refresh"
                    onClick={() => doctorId && fetchPatients(doctorId)}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="doctor-patients-summary">
                <div className="doctor-patients-summary-icon">
                    <Users size={25} />
                </div>

                <div>
                    <h2>{patients.length}</h2>
                    <p>Total Patients</p>
                </div>
            </div>

            <div className="doctor-patients-search">
                <Search size={19} />
                <input
                    type="text"
                    placeholder="Search by patient name, email, phone or blood group..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="doctor-patients-message">
                    Loading patients...
                </div>
            ) : error ? (
                <div className="doctor-patients-error">
                    {error}
                    <button onClick={() => doctorId && fetchPatients(doctorId)}>
                        Try Again
                    </button>
                </div>
            ) : filteredPatients.length === 0 ? (
                <div className="doctor-patients-empty">
                    <Users size={42} />
                    <h3>
                        {patients.length === 0
                            ? "No patients found"
                            : "No matching patients"}
                    </h3>
                    <p>
                        {patients.length === 0
                            ? "Patients with appointments will appear here."
                            : "Try searching with a different name or detail."}
                    </p>
                </div>
            ) : (
                <div className="doctor-patients-grid">
                    {filteredPatients.map((patient) => (
                        <div
                            className="doctor-patient-card"
                            key={patient.patientId}
                        >
                            <div className="doctor-patient-card-header">
                                <div className="doctor-patient-avatar">
                                    <UserRound size={25} />
                                </div>

                                <div className="doctor-patient-name">
                                    <h3>{patient.patientName}</h3>
                                    <span>
                                        Patient ID: {patient.patientId}
                                    </span>
                                </div>
                            </div>

                            <div className="doctor-patient-info">
                                <div>
                                    <Mail size={17} />
                                    <span>{patient.email || "Not available"}</span>
                                </div>

                                <div>
                                    <Phone size={17} />
                                    <span>{patient.phone || "Not available"}</span>
                                </div>

                                <div>
                                    <CalendarDays size={17} />
                                    <span>
                                        {patient.age} years · {patient.gender || "Not specified"}
                                    </span>
                                </div>

                                <div>
                                    <Droplets size={17} />
                                    <span>
                                        Blood Group: {patient.bloodGroup || "Not specified"}
                                    </span>
                                </div>
                            </div>

                            <button
                                className="doctor-patient-view-button"
                                onClick={() =>
                                    navigate(`/doctor/patients/${patient.patientId}`, {
                                        state: { patient }
                                    })
                                }
                            >
                                <Eye size={17} />
                                View Patient Details
                            </button>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
};

export default DoctorPatients;
