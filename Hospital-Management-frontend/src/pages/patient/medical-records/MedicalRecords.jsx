
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    FileText,
    Download,
    Eye,
    CalendarDays,
    AlertCircle
} from "lucide-react";

import api from "../../../services/api";
import "./MedicalRecords.css";

const MedicalRecords = () => {
    const navigate = useNavigate();

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMedicalRecords();
    }, []);

    const fetchMedicalRecords = async () => {
        try {
            setLoading(true);
            setError("");

            // Get logged-in patient's ID
            const patientResponse = await api.get(
                "/patient/dashboard/me/patient-id"
            );

            const patientId =
                patientResponse.data?.patientId ?? patientResponse.data;

            // Fetch medical records for this patient
            const recordsResponse = await api.get(
                `/medical-records/patient/${patientId}`
            );

            setRecords(
                Array.isArray(recordsResponse.data)
                    ? recordsResponse.data
                    : []
            );
        } catch (err) {
            console.error("Error fetching medical records:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load medical records. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="medical-records-page">

            <main className="medical-records-content">

                {/* Back Button */}
                <button
                    className="medical-records-back-button"
                    onClick={() => navigate("/")}
                >
                    <ArrowLeft size={19} />
                    Back
                </button>

                {/* Page Heading */}
                <header className="medical-records-header">

                    <div className="medical-records-heading-icon">
                        <FileText size={30} />
                    </div>

                    <div className="medical-records-heading">
                        <h1>Medical Records</h1>
                        <p>View your medical reports and documents</p>
                    </div>

                </header>

                {/* Summary Card */}
                <section className="medical-records-summary">

                    <div className="medical-records-summary-icon">
                        <FileText size={25} />
                    </div>

                    <div>
                        <p>Total Medical Records</p>
                        <h2>{records.length}</h2>
                    </div>

                </section>

                {/* Medical Records Content */}
                {loading ? (
                    <div className="medical-records-loading">
                        <div className="medical-records-loader"></div>
                        <p>Loading medical records...</p>
                    </div>
                ) : error ? (
                    <div className="medical-records-error">
                        <AlertCircle size={22} />
                        <p>{error}</p>

                        <button onClick={fetchMedicalRecords}>
                            Try Again
                        </button>
                    </div>
                ) : records.length === 0 ? (
                    <div className="medical-records-empty">
                        <div className="medical-records-empty-icon">
                            <FileText size={40} />
                        </div>

                        <h3>No Medical Records Found</h3>

                        <p>
                            Your medical reports and documents will appear
                            here when they are added.
                        </p>
                    </div>
                ) : (
                    <div className="medical-records-list">

                        <div className="medical-records-list-header">
                            <div>
                                <h2>Your Records</h2>
                                <p>All your available medical documents</p>
                            </div>
                        </div>

                        <div className="medical-records-grid">

                            {records.map((record) => (
                                <div
                                    className="medical-record-card"
                                    key={record.recordId}
                                >
                                    <div className="medical-record-card-top">

                                        <div className="medical-record-icon">
                                            <FileText size={23} />
                                        </div>

                                        <span className="medical-record-type">
                                            {record.recordType || "Medical"}
                                        </span>

                                    </div>

                                    <h3>{record.recordName}</h3>

                                    <p className="medical-record-description">
                                        {record.description ||
                                            "No description available"}
                                    </p>

                                    <div className="medical-record-date">
                                        <CalendarDays size={15} />
                                        <span>
                                            {formatDate(record.recordDate)}
                                        </span>
                                    </div>

                                    <div className="medical-record-actions">

                                        {record.fileUrl ? (
                                            <>
                                                <a
                                                    href={record.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="medical-record-view-button"
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </a>

                                                <a
                                                    href={record.fileUrl}
                                                    download
                                                    className="medical-record-download-button"
                                                >
                                                    <Download size={16} />
                                                    Download
                                                </a>
                                            </>
                                        ) : (
                                            <span className="medical-record-no-file">
                                                No document attached
                                            </span>
                                        )}

                                    </div>
                                </div>
                            ))}

                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default MedicalRecords;
