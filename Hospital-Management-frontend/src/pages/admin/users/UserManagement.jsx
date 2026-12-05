
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    Users,
    Mail,
    Phone,
    UserRound
} from "lucide-react";

import AdminLayout from "../layout/AdminLayout";
import api from "../../../services/api";
import "./UserManagement.css";

const UserManagement = () => {

    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/users/getUsers");
            const sortedUsers = (response.data || []).sort(
                (a, b) => a.id - b.id
            );

            setUsers(sortedUsers);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load user details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return users.filter((user) => {
            const matchesSearch =
                user.name?.toLowerCase().includes(search) ||
                user.email?.toLowerCase().includes(search) ||
                user.phone?.includes(search) ||
                user.role?.toLowerCase().includes(search);

            const matchesRole =
                roleFilter === "ALL" ||
                user.role?.toUpperCase() === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, roleFilter]);

    return (
        <AdminLayout
            title="User Management"
            subtitle="View all registered users and their roles."
            actions={
                <button
                    className="user-refresh-btn"
                    onClick={fetchUsers}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            }
        >
            <div className="user-management">

                <div className="user-summary-card">
                    <div className="user-summary-icon">
                        <Users size={25} />
                    </div>

                    <div>
                        <p>Total Users</p>
                        <h2>{users.length}</h2>
                    </div>
                </div>

                <div className="user-table-section">

                    <div className="user-table-header">
                        <div>
                            <h2>Registered Users</h2>
                            <p>{filteredUsers.length} user(s) found</p>
                        </div>

                        <div className="user-filters">

                            <div className="user-search-box">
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

                            <select
                                value={roleFilter}
                                onChange={(e) =>
                                    setRoleFilter(e.target.value)
                                }
                            >
                                <option value="ALL">All Roles</option>
                                <option value="ADMIN">Admin</option>
                                <option value="DOCTOR">Doctor</option>
                                <option value="PATIENT">Patient</option>
                            </select>

                        </div>
                    </div>

                    {loading ? (
                        <div className="user-message">
                            Loading users...
                        </div>
                    ) : error ? (
                        <div className="user-error">
                            {error}
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="user-message">
                            No users found.
                        </div>
                    ) : (
                        <div className="user-table-wrapper">
                            <table className="user-table">
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Contact</th>
                                        <th>Role</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>
                                                <div className="user-name-cell">
                                                    <div className="user-avatar">
                                                        <UserRound size={20} />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {user.name}
                                                        </strong>
                                                        <small>
                                                            ID: {user.id}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="user-contact">
                                                    <span>
                                                        <Mail size={14} />
                                                        {user.email}
                                                    </span>

                                                    <span>
                                                        <Phone size={14} />
                                                        {user.phone}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`user-role-badge ${user.role?.toLowerCase()}`}>
                                                    {user.role}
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

export default UserManagement;
