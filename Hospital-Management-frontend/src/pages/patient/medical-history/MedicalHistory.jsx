
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ClipboardList,
    CalendarDays,
    HeartPulse,
    Pill,
    AlertCircle,
    RefreshCw,
    Search
} from "lucide-react";

import api from "../../../services/api";
import "./MedicalHistory.css";

const MedicalHistory = () => {
    const navigate = useNavigate();

    const [patientId, setPatientId] = useState(null);
    const [histories, setHistories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const formatDate = (date) => {
        if (!date) return "Date not available";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    const fetchMedicalHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const idResponse = await api.get(
                "/patient/dashboard/me/patient-id"
            );

            const id = idResponse.data?.patientId ?? idResponse.data;

            setPatientId(id);

            const response = await api.get(
                `/patient/dashboard/${id}/medical-history`
            );

            setHistories(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("Medical history error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your medical history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedicalHistory();
    }, []);

    // Filter medical history by condition name
    const filteredHistories = histories.filter((history) =>
        history.conditionName
            ?.toLowerCase()
            .includes(searchTerm.trim().toLowerCase())
    );

    return (
        <div className="medical-history-page">

            {/* Header */}
            <header className="medical-history-header">

                <button
                    className="medical-history-back"
                    onClick={() => navigate("/patient/")}
                >
                    <ArrowLeft size={20} />
                    Back
                </button>

                <div className="medical-history-heading">
                    <div className="medical-history-heading-icon">
                        <ClipboardList size={25} />
                    </div>

                    <div>
                        <h1>Medical History</h1>
                        <p>View your previous diagnoses and treatments</p>
                    </div>
                </div>

            </header>

            <main className="medical-history-content">

                {/* Summary */}
                <section className="medical-history-summary">

                    <div className="history-summary-icon">
                        <HeartPulse size={25} />
                    </div>

                    <div>
                        <p>Total Medical History</p>
                        <h2>{histories.length}</h2>
                    </div>

                </section>

                {/* Search */}
                {!loading && !error && histories.length > 0 && (
                    <div className="medical-history-search">

                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by condition name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                    </div>
                )}

                {/* Loading */}
                {loading ? (

                    <div className="medical-history-loading">
                        <div className="history-loader"></div>
                        <p>Loading your medical history...</p>
                    </div>

                ) : error ? (

                    /* Error */
                    <div className="medical-history-error">

                        <AlertCircle size={35} />

                        <h3>Something went wrong</h3>

                        <p>{error}</p>

                        <button onClick={fetchMedicalHistory}>
                            <RefreshCw size={17} />
                            Try Again
                        </button>

                    </div>

                ) : histories.length === 0 ? (

                    /* Empty State */
                    <div className="medical-history-empty">

                        <div className="history-empty-icon">
                            <ClipboardList size={35} />
                        </div>

                        <h3>No Medical History Found</h3>

                        <p>
                            Your diagnosis and treatment history
                            will appear here when available.
                        </p>

                    </div>

                ) : (

                    /* Medical History Records */
                    <section className="medical-history-list">

                        <div className="history-list-heading">

                            <div>
                                <h2>Your Medical Records</h2>

                                <p>
                                    A history of your diagnoses and treatments
                                </p>
                            </div>

                            <span>
                                {filteredHistories.length} Records
                            </span>

                        </div>

                        {filteredHistories.length === 0 ? (

                            <p className="no-search-results">
                                No medical history found for "{searchTerm}".
                            </p>

                        ) : (

                            filteredHistories.map((history) => (

                                <article
                                    className="history-card"
                                    key={history.historyId}
                                >

                                    <div className="history-card-top">

                                        <div className="history-condition">

                                            <div className="condition-icon">
                                                <HeartPulse size={21} />
                                            </div>

                                            <div>
                                                <h3>
                                                    {history.conditionName ||
                                                        "Condition not specified"}
                                                </h3>

                                                <span>
                                                    History ID: #{history.historyId}
                                                </span>
                                            </div>

                                        </div>

                                        <div className="history-date">
                                            <CalendarDays size={17} />
                                            {formatDate(history.diagnosisDate)}
                                        </div>

                                    </div>

                                    <div className="history-card-details">

                                        <div className="history-detail">
                                            <h4>Description</h4>

                                            <p>
                                                {history.description ||
                                                    "No description available"}
                                            </p>
                                        </div>

                                        <div className="history-detail">

                                            <h4>
                                                <Pill size={16} />
                                                Treatment
                                            </h4>

                                            <p>
                                                {history.treatment ||
                                                    "No treatment information available"}
                                            </p>

                                        </div>

                                        <div className="history-detail allergy-detail">

                                            <h4>
                                                <AlertCircle size={16} />
                                                Allergies
                                            </h4>

                                            <p>
                                                {history.allergies ||
                                                    "No allergy information available"}
                                            </p>

                                        </div>

                                    </div>

                                </article>

                            ))

                        )}

                    </section>

                )}

            </main>

        </div>
    );
};

export default MedicalHistory;
