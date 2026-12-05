
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    Droplets,
    FileText,
    History,
    Pill,
    ExternalLink,
    RefreshCw
} from "lucide-react";

import doctorService from "../../services/doctorService";
import api from "../../services/api";
import "./DoctorPatientDetails.css";

const DoctorPatientDetails = () => {
    const { patientId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(location.state?.patient || null);
    const [doctorId, setDoctorId] = useState(null);

    const [activeTab, setActiveTab] = useState("records");

    const [medicalRecords, setMedicalRecords] = useState([]);
    const [medicalHistory, setMedicalHistory] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const fetchPatientDetails = async (id) => {
        try {
            setLoading(true);
            setError("");

            // Get patient profile if page was opened directly or refreshed.
            if (!patient) {
                const patientResponse = await api.get(
                    `/doctor/dashboard/${id}/patients`
                );

                const selectedPatient = patientResponse.data.find(
                    (item) => String(item.patientId) === String(patientId)
                );

                if (!selectedPatient) {
                    throw new Error("Patient not found.");
                }

                setPatient(selectedPatient);
            }

            const [recordsResult, historyResult, appointmentsResult] =
                await Promise.allSettled([
                    api.get(
                        `/doctor/dashboard/${id}/patients/${patientId}/medical-records`
                    ),
                    api.get(
                        `/doctor/dashboard/${id}/patients/${patientId}/medical-history`
                    ),
                    api.get(`/doctor/dashboard/${id}/appointments`)
                ]);

            if (recordsResult.status === "fulfilled") {
                setMedicalRecords(recordsResult.value.data || []);
            } else {
                console.error("Medical records error:", recordsResult.reason);
                setMedicalRecords([]);
            }

            if (historyResult.status === "fulfilled") {
                setMedicalHistory(historyResult.value.data || []);
            } else {
                console.error("Medical history error:", historyResult.reason);
                setMedicalHistory([]);
            }

            if (appointmentsResult.status === "fulfilled") {
                const patientAppointments = (
                    appointmentsResult.value.data || []
                ).filter(
                    (appointment) =>
                        String(appointment.patientId) === String(patientId)
                );

                // Each appointment can have one prescription.
                const prescriptionResults = await Promise.allSettled(
                    patientAppointments.map((appointment) =>
                        api.get(
                            `/doctor/dashboard/${id}/appointments/${appointment.appointmentId}/prescription`
                        )
                    )
                );

                const patientPrescriptions = prescriptionResults
                    .filter((result) => result.status === "fulfilled")
                    .map((result) => result.value.data);

                setPrescriptions(patientPrescriptions);
            } else {
                console.error(
                    "Appointments error:",
                    appointmentsResult.reason
                );
                setPrescriptions([]);
            }
        } catch (err) {
            console.error("Error loading patient details:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load patient details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadDetails = async () => {
            try {
                const id = await doctorService.getDoctorId();
                setDoctorId(id);
                await fetchPatientDetails(id);
            } catch (err) {
                console.error("Error getting doctor ID:", err);
                setError("Unable to identify the logged-in doctor.");
                setLoading(false);
            }
        };

        loadDetails();
    }, [patientId]);

    const renderRecords = () => {
        if (medicalRecords.length === 0) {
            return (
                <div className="patient-details-empty">
                    <FileText size={42} />
                    <h3>No Medical Records</h3>
                    <p>No medical records are available for this patient.</p>
                </div>
            );
        }

        return (
            <div className="patient-medical-list">
                {medicalRecords.map((record) => (
                    <div className="patient-medical-card" key={record.recordId}>
                        <div className="patient-medical-card-heading">
                            <div className="patient-medical-icon records-icon">
                                <FileText size={21} />
                            </div>

                            <div>
                                <h3>{record.recordName}</h3>
                                <span>{record.recordType || "Medical Record"}</span>
                            </div>
                        </div>

                        <div className="patient-medical-description">
                            <p>{record.description || "No description available."}</p>
                        </div>

                        <div className="patient-medical-footer">
                            <span>
                                <CalendarDays size={15} />
                                {formatDate(record.recordDate)}
                            </span>

                            {record.fileUrl && (
                                <a
                                    href={record.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="patient-record-link"
                                >
                                    View File
                                    <ExternalLink size={15} />
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderHistory = () => {
        if (medicalHistory.length === 0) {
            return (
                <div className="patient-details-empty">
                    <History size={42} />
                    <h3>No Medical History</h3>
                    <p>No medical history is available for this patient.</p>
                </div>
            );
        }

        return (
            <div className="patient-medical-list">
                {medicalHistory.map((history) => (
                    <div className="patient-medical-card" key={history.historyId}>
                        <div className="patient-medical-card-heading">
                            <div className="patient-medical-icon history-icon">
                                <History size={21} />
                            </div>

                            <div>
                                <h3>{history.conditionName}</h3>
                                <span>
                                    Diagnosed: {formatDate(history.diagnosisDate)}
                                </span>
                            </div>
                        </div>

                        <div className="patient-medical-content">
                            <div>
                                <strong>Description</strong>
                                <p>{history.description || "Not available"}</p>
                            </div>

                            <div>
                                <strong>Treatment</strong>
                                <p>{history.treatment || "Not available"}</p>
                            </div>

                            <div>
                                <strong>Allergies</strong>
                                <p>{history.allergies || "Not available"}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderPrescriptions = () => {
        if (prescriptions.length === 0) {
            return (
                <div className="patient-details-empty">
                    <Pill size={42} />
                    <h3>No Prescriptions</h3>
                    <p>No prescriptions are available for this patient.</p>
                </div>
            );
        }

        return (
            <div className="patient-medical-list">
                {prescriptions.map((prescription) => (
                    <div
                        className="patient-medical-card"
                        key={prescription.prescriptionId}
                    >
                        <div className="patient-medical-card-heading">
                            <div className="patient-medical-icon prescription-icon">
                                <Pill size={21} />
                            </div>

                            <div>
                                <h3>Prescription #{prescription.prescriptionId}</h3>
                                <span>
                                    Appointment ID: {prescription.appointmentId}
                                </span>
                            </div>
                        </div>

                        <div className="patient-medical-content">
                            <div>
                                <strong>Diagnosis</strong>
                                <p>{prescription.diagnosis}</p>
                            </div>

                            <div>
                                <strong>Medicines</strong>
                                <p className="prescription-text">
                                    {prescription.medicines}
                                </p>
                            </div>

                            <div>
                                <strong>Instructions</strong>
                                <p>{prescription.instructions || "No instructions provided."}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="doctor-patient-details-page">

            <div className="patient-details-header">
                <button
                    className="patient-details-back"
                    onClick={() => navigate("/doctor/patients")}
                >
                    <ArrowLeft size={19} />
                    Back to Patients
                </button>

                <button
                    className="patient-details-refresh"
                    onClick={() => doctorId && fetchPatientDetails(doctorId)}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="patient-details-message">
                    Loading patient details...
                </div>
            ) : error ? (
                <div className="patient-details-error">
                    {error}
                    <button
                        onClick={() => doctorId && fetchPatientDetails(doctorId)}
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                <>
                    <div className="patient-profile-card">
                        <div className="patient-profile-top">
                            <div className="patient-profile-avatar">
                                <UserRound size={34} />
                            </div>

                            <div>
                                <h1>{patient?.patientName}</h1>
                                <p>Patient ID: {patient?.patientId}</p>
                            </div>
                        </div>

                        <div className="patient-profile-info">
                            <div>
                                <Mail size={18} />
                                <span>{patient?.email || "Not available"}</span>
                            </div>

                            <div>
                                <Phone size={18} />
                                <span>{patient?.phone || "Not available"}</span>
                            </div>

                            <div>
                                <CalendarDays size={18} />
                                <span>{patient?.age} years · {patient?.gender}</span>
                            </div>

                            <div>
                                <Droplets size={18} />
                                <span>Blood Group: {patient?.bloodGroup || "Not specified"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="patient-details-section">
                        <div className="patient-details-title">
                            <h2>Patient Medical Information</h2>
                            <p>View the patient's medical records, history and prescriptions.</p>
                        </div>

                        <div className="patient-details-tabs">
                            <button
                                className={activeTab === "records" ? "active" : ""}
                                onClick={() => setActiveTab("records")}
                            >
                                <FileText size={18} />
                                Medical Records
                            </button>

                            <button
                                className={activeTab === "history" ? "active" : ""}
                                onClick={() => setActiveTab("history")}
                            >
                                <History size={18} />
                                Medical History
                            </button>

                            <button
                                className={activeTab === "prescriptions" ? "active" : ""}
                                onClick={() => setActiveTab("prescriptions")}
                            >
                                <Pill size={18} />
                                Prescriptions
                            </button>
                        </div>

                        <div className="patient-details-tab-content">
                            {activeTab === "records" && renderRecords()}
                            {activeTab === "history" && renderHistory()}
                            {activeTab === "prescriptions" && renderPrescriptions()}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default DoctorPatientDetails;
