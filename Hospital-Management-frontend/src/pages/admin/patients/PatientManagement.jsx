
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    Users,
    Mail,
    Phone,
    MapPin,
    Droplet,
    UserRound
} from "lucide-react";

import AdminLayout from "../layout/AdminLayout";
import api from "../../../services/api";
import "./PatientManagement.css";

const PatientManagement = () => {

    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPatients = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/patients/admin");

            const sortedPatients = (response.data || []).sort(
                (a, b) => a.patientId - b.patientId
            );

            setPatients(sortedPatients);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load patient details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    const filteredPatients = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return patients.filter((patient) =>
            patient.name?.toLowerCase().includes(search) ||
            patient.email?.toLowerCase().includes(search) ||
            patient.phone?.includes(search) ||
            patient.bloodGroup?.toLowerCase().includes(search)
        );
    }, [patients, searchTerm]);

    return (

        <AdminLayout
            title="Patient Management"
            subtitle="View and manage registered patients."
            actions={
                <button
                    className="patient-refresh-btn"
                    onClick={fetchPatients}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            }
        >

            <div className="patient-management">



                <div className="patient-summary-card">
                    <div className="patient-summary-icon">
                        <Users size={25} />
                    </div>

                    <div>
                        <p>Total Patients</p>
                        <h2>{patients.length}</h2>
                    </div>
                </div>

                <div className="patient-table-section">

                    <div className="patient-table-header">
                        <div>
                            <h2>Registered Patients</h2>
                            <p>
                                {filteredPatients.length} patient(s) found
                            </p>
                        </div>

                        <div className="patient-search-box">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search name, email, phone..."
                                value={searchTerm}
                                onChange={(e) =>
                                    setSearchTerm(e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="patient-message">
                            Loading patients...
                        </div>
                    ) : error ? (
                        <div className="patient-error">
                            {error}
                        </div>
                    ) : filteredPatients.length === 0 ? (
                        <div className="patient-message">
                            No patients found.
                        </div>
                    ) : (
                        <div className="patient-table-wrapper">
                            <table className="patient-table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Contact</th>
                                        <th>Age / Gender</th>
                                        <th>Blood Group</th>
                                        <th>Address</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredPatients.map((patient) => (
                                        <tr key={patient.patientId}>
                                            <td>
                                                <div className="patient-name-cell">
                                                    <div className="patient-avatar">
                                                        <UserRound size={20} />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {patient.name}
                                                        </strong>
                                                        <small>
                                                            ID: {patient.patientId}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="patient-contact">
                                                    <span>
                                                        <Mail size={14} />
                                                        {patient.email}
                                                    </span>
                                                    <span>
                                                        <Phone size={14} />
                                                        {patient.phone}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {patient.age} years
                                                <br />
                                                {patient.gender}
                                            </td>

                                            <td>
                                                <span className="patient-blood-group">
                                                    <Droplet size={14} />
                                                    {patient.bloodGroup || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="patient-address">
                                                    <MapPin size={15} />
                                                    {patient.address || "N/A"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>
            </div>
        </AdminLayout>
    );
};

export default PatientManagement;