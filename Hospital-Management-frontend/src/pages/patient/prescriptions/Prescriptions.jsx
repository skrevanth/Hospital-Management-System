
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Pill,
    ClipboardList,
    Search,
    FileText,
    CalendarCheck,
    AlertCircle,
    RefreshCw,
    Stethoscope
} from "lucide-react";

import api from "../../../services/api";
import "./Prescriptions.css";

const Prescriptions = () => {
    const navigate = useNavigate();

    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // Fetch logged-in patient's prescriptions
    const fetchPrescriptions = async () => {
        try {
            setLoading(true);
            setError("");

            const idResponse = await api.get(
                "/patient/dashboard/me/patient-id"
            );

            const patientId =
                idResponse.data?.patientId ?? idResponse.data;

            const response = await api.get(
                `/patient/dashboard/${patientId}/prescriptions`
            );

            setPrescriptions(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("Prescriptions error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your prescriptions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    // Search prescriptions by diagnosis
    const filteredPrescriptions = prescriptions.filter((prescription) => {
        const diagnosis = prescription.diagnosis || "";

        return diagnosis
            .toLowerCase()
            .trim()
            .includes(searchTerm.toLowerCase().trim());
    });

    return (
        <div className="prescriptions-page">

            {/* Header */}
            <header className="prescriptions-header">

                <button
                    className="prescriptions-back"
                    onClick={() => navigate("/patient/")}
                >
                    <ArrowLeft size={20} />
                    Back
                </button>

                <div className="prescriptions-heading">

                    <div className="prescriptions-heading-icon">
                        <Pill size={25} />
                    </div>

                    <div>
                        <h1>My Prescriptions</h1>
                        <p>
                            View medicines and instructions prescribed by your doctor
                        </p>
                    </div>

                </div>

            </header>

            <main className="prescriptions-content">

                {/* Summary */}
                <section className="prescriptions-summary">

                    <div className="prescriptions-summary-icon">
                        <ClipboardList size={25} />
                    </div>

                    <div>
                        <p>Total Prescriptions</p>
                        <h2>{prescriptions.length}</h2>
                    </div>

                </section>

                {/* Search */}
                {!loading && !error && prescriptions.length > 0 && (
                    <div className="prescriptions-search">

                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by diagnosis..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                    </div>
                )}

                {/* Loading */}
                {loading ? (

                    <div className="prescriptions-loading">
                        <div className="prescriptions-loader"></div>
                        <p>Loading your prescriptions...</p>
                    </div>

                ) : error ? (

                    /* Error */
                    <div className="prescriptions-error">

                        <AlertCircle size={35} />

                        <h3>Something went wrong</h3>

                        <p>{error}</p>

                        <button onClick={fetchPrescriptions}>
                            <RefreshCw size={17} />
                            Try Again
                        </button>

                    </div>

                ) : prescriptions.length === 0 ? (

                    /* Empty State */
                    <div className="prescriptions-empty">

                        <div className="prescriptions-empty-icon">
                            <Pill size={35} />
                        </div>

                        <h3>No Prescriptions Found</h3>

                        <p>
                            Your doctor's prescriptions will appear here
                            when available.
                        </p>

                    </div>

                ) : (

                    /* Prescription List */
                    <section className="prescriptions-list">

                        <div className="prescriptions-list-heading">

                            <div>
                                <h2>Your Prescriptions</h2>
                                <p>
                                    Medicines and instructions provided by your doctor
                                </p>
                            </div>

                            <span>
                                {filteredPrescriptions.length} Records
                            </span>

                        </div>

                        {filteredPrescriptions.length === 0 ? (

                            <p className="prescriptions-no-results">
                                No prescriptions found for "{searchTerm}".
                            </p>

                        ) : (

                            filteredPrescriptions.map((prescription) => (

                                <article
                                    className="prescription-card"
                                    key={prescription.prescriptionId}
                                >

                                    {/* Card Header */}
                                    <div className="prescription-card-header">

                                        <div className="prescription-title">

                                            <div className="prescription-card-icon">
                                                <FileText size={21} />
                                            </div>

                                            <div>
                                                <h3>
                                                    {prescription.diagnosis ||
                                                        "Diagnosis not specified"}
                                                </h3>

                                                <span>
                                                    Prescription ID: #
                                                    {prescription.prescriptionId}
                                                </span>
                                            </div>

                                        </div>

                                        <div className="prescription-appointment">
                                            <CalendarCheck size={17} />
                                            Appointment #{prescription.appointmentId}
                                        </div>

                                    </div>

                                    {/* Card Details */}
                                    <div className="prescription-details">

                                        <div className="prescription-detail">

                                            <h4>
                                                <Pill size={17} />
                                                Prescribed Medicines
                                            </h4>

                                            <p>
                                                {prescription.medicines ||
                                                    "No medicine details available"}
                                            </p>

                                        </div>

                                        <div className="prescription-detail">

                                            <h4>
                                                <Stethoscope size={17} />
                                                Doctor's Instructions
                                            </h4>

                                            <p>
                                                {prescription.instructions ||
                                                    "No instructions available"}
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

export default Prescriptions;
