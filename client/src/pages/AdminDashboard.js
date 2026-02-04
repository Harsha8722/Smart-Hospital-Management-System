import React, { useState, useEffect } from 'react';
import { adminAPI, billingAPI, medicalRecordsAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('stats');
    const [stats, setStats] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [users, setUsers] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [bills, setBills] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [doctorFilter, setDoctorFilter] = useState({ status: 'all', page: 1 });
    const [userFilter, setUserFilter] = useState({ role: 'all', search: '', page: 1 });
    const [appointmentFilter, setAppointmentFilter] = useState({ status: '', page: 1 });
    const [billFilter, setBillFilter] = useState({ paymentStatus: '', page: 1 });
    const [recordFilter, setRecordFilter] = useState({ page: 1 });

    // Pagination
    const [doctorPages, setDoctorPages] = useState(1);
    const [userPages, setUserPages] = useState(1);
    const [appointmentPages, setAppointmentPages] = useState(1);
    const [billPages, setBillPages] = useState(1);
    const [recordPages, setRecordPages] = useState(1);

    // Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createFormData, setCreateFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'patient',
        specialization: '',
        experience: 0,
        onlineFee: 500,
        inPersonFee: 800
    });
    const [createLoading, setCreateLoading] = useState(false);

    useEffect(() => {
        fetchStats();
    }, []);

    useEffect(() => {
        if (activeTab === 'doctors') fetchDoctors();
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'appointments') fetchAppointments();
        if (activeTab === 'billing') fetchBills();
        if (activeTab === 'records') fetchRecords();
    }, [activeTab, doctorFilter, userFilter, appointmentFilter, billFilter, recordFilter]);

    const fetchStats = async () => {
        try {
            const res = await adminAPI.getStats();
            setStats(res.data.stats);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching stats:', error);
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllDoctors(doctorFilter);
            setDoctors(res.data.doctors);
            setDoctorPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching doctors:', error);
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllUsers(userFilter);
            setUsers(res.data.users);
            setUserPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
        }
    };

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllAppointments(appointmentFilter);
            setAppointments(res.data.appointments);
            setAppointmentPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching appointments:', error);
            setLoading(false);
        }
    };

    const fetchBills = async () => {
        try {
            setLoading(true);
            const res = await billingAPI.getAll(billFilter);
            setBills(res.data.bills);
            setBillPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching bills:', error);
            setLoading(false);
        }
    };

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const res = await medicalRecordsAPI.getAll(recordFilter);
            setRecords(res.data.records);
            setRecordPages(res.data.totalPages);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching records:', error);
            setLoading(false);
        }
    };

    const handleApproveDoctor = async (doctorId, isApproved) => {
        try {
            await adminAPI.approveDoctor(doctorId, isApproved);
            fetchDoctors();
            fetchStats();
        } catch (error) {
            console.error('Error approving doctor:', error);
        }
    };

    const handleDeleteDoctor = async (doctorId) => {
        if (window.confirm('Are you sure you want to delete this doctor?')) {
            try {
                await adminAPI.deleteDoctor(doctorId);
                fetchDoctors();
                fetchStats();
            } catch (error) {
                console.error('Error deleting doctor:', error);
            }
        }
    };

    const handleToggleUser = async (userId) => {
        try {
            await adminAPI.toggleUser(userId);
            fetchUsers();
        } catch (error) {
            console.error('Error toggling user:', error);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await adminAPI.createUser(createFormData);
            alert(`${createFormData.role} created successfully!`);
            setShowCreateModal(false);
            setCreateFormData({
                name: '', email: '', password: '', phone: '',
                role: 'patient', specialization: '', experience: 0,
                onlineFee: 500, inPersonFee: 800
            });

            // Refresh current tab
            if (activeTab === 'doctors') fetchDoctors();
            if (activeTab === 'users') fetchUsers();
            fetchStats();
        } catch (error) {
            console.error('Error creating user:', error);
            alert(error.response?.data?.message || 'Failed to create user');
        } finally {
            setCreateLoading(false);
        }
    };

    const renderCreateModal = () => (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Add New {createFormData.role === 'doctor' ? 'Doctor' : 'User'}</h2>
                    <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
                </div>
                <form onSubmit={handleCreateUser}>
                    <div className="form-group">
                        <label>Role</label>
                        <select
                            value={createFormData.role}
                            onChange={(e) => setCreateFormData({ ...createFormData, role: e.target.value })}
                        >
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                            <option value="receptionist">Receptionist</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Name</label>
                            <input
                                type="text"
                                required
                                value={createFormData.name}
                                onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                required
                                value={createFormData.email}
                                onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input
                                type="text"
                                required
                                value={createFormData.phone}
                                onChange={(e) => setCreateFormData({ ...createFormData, phone: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                required
                                value={createFormData.password}
                                onChange={(e) => setCreateFormData({ ...createFormData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    {createFormData.role === 'doctor' && (
                        <div className="doctor-fields">
                            <h3>Doctor Details</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Specialization</label>
                                    <select
                                        value={createFormData.specialization}
                                        onChange={(e) => setCreateFormData({ ...createFormData, specialization: e.target.value })}
                                    >
                                        <option value="">Select Specialization</option>
                                        <option value="General Physician">General Physician</option>
                                        <option value="Cardiologist">Cardiologist</option>
                                        <option value="Dermatologist">Dermatologist</option>
                                        <option value="Neurologist">Neurologist</option>
                                        <option value="Pediatrician">Pediatrician</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Experience (Years)</label>
                                    <input
                                        type="number"
                                        value={createFormData.experience}
                                        onChange={(e) => setCreateFormData({ ...createFormData, experience: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" onClick={() => setShowCreateModal(false)}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={createLoading}>
                            {createLoading ? 'Creating...' : 'Create Account'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    const renderStatsTab = () => (
        <div className="stats-section">
            <h2>Platform Statistics</h2>
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <p className="stat-label">Total Patients</p>
                        <p className="stat-value">{stats?.users?.total || 0}</p>
                        <p className="stat-sublabel">Admitted: {stats?.users?.admitted || 0}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">👨‍⚕️</div>
                    <div className="stat-info">
                        <p className="stat-label">Doctors</p>
                        <p className="stat-value">{stats?.doctors?.approved || 0}</p>
                        <p className="stat-sublabel">Pending: {stats?.doctors?.pending || 0}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📅</div>
                    <div className="stat-info">
                        <p className="stat-label">Appointments</p>
                        <p className="stat-value">{stats?.appointments?.total || 0}</p>
                        <p className="stat-sublabel">Pending: {stats?.appointments?.pending || 0}</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                        <p className="stat-label">Total Revenue</p>
                        <p className="stat-value">₹{stats?.revenue?.total?.toLocaleString() || 0}</p>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderDoctorsTab = () => (
        <div className="doctors-section">
            <div className="section-header">
                <h2>Doctors Management</h2>
                <div className="filters">
                    <select
                        value={doctorFilter.status}
                        onChange={(e) => setDoctorFilter({ ...doctorFilter, status: e.target.value, page: 1 })}
                    >
                        <option value="all">All Doctors</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending Approval</option>
                    </select>
                    <button
                        className="btn-add"
                        onClick={() => {
                            setCreateFormData({ ...createFormData, role: 'doctor' });
                            setShowCreateModal(true);
                        }}
                    >
                        + Add Doctor
                    </button>
                </div>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Specialization</th>
                            <th>Experience</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {doctors.map((doctor) => (
                            <tr key={doctor._id}>
                                <td>{doctor.userId?.name}</td>
                                <td>{doctor.specialization}</td>
                                <td>{doctor.experience} years</td>
                                <td>{doctor.userId?.email}</td>
                                <td>
                                    <span className={`status-badge ${doctor.isApproved ? 'approved' : 'pending'}`}>
                                        {doctor.isApproved ? 'Approved' : 'Pending'}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        {!doctor.isApproved && (
                                            <button
                                                className="btn-approve"
                                                onClick={() => handleApproveDoctor(doctor._id, true)}
                                            >
                                                ✓ Approve
                                            </button>
                                        )}
                                        <button
                                            className="btn-delete"
                                            onClick={() => handleDeleteDoctor(doctor._id)}
                                        >
                                            🗑 Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {doctorPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: doctorPages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={doctorFilter.page === i + 1 ? 'active' : ''}
                            onClick={() => setDoctorFilter({ ...doctorFilter, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    const renderUsersTab = () => (
        <div className="users-section">
            <div className="section-header">
                <h2>Users Management</h2>
                <div className="filters">
                    <select
                        value={userFilter.role}
                        onChange={(e) => setUserFilter({ ...userFilter, role: e.target.value, page: 1 })}
                    >
                        <option value="all">All Roles</option>
                        <option value="patient">Patients</option>
                        <option value="doctor">Doctors</option>
                        <option value="receptionist">Receptionists</option>
                        <option value="admin">Admins</option>
                    </select>
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={userFilter.search}
                        onChange={(e) => setUserFilter({ ...userFilter, search: e.target.value, page: 1 })}
                    />
                    <button
                        className="btn-add"
                        onClick={() => {
                            setCreateFormData({ ...createFormData, role: 'patient' });
                            setShowCreateModal(true);
                        }}
                    >
                        + Add User
                    </button>
                </div>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user._id}>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>
                                    <span className="role-badge">{user.role}</span>
                                </td>
                                <td>
                                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className={user.isActive ? 'btn-deactivate' : 'btn-activate'}
                                        onClick={() => handleToggleUser(user._id)}
                                    >
                                        {user.isActive ? '⊗ Deactivate' : '✓ Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {userPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: userPages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={userFilter.page === i + 1 ? 'active' : ''}
                            onClick={() => setUserFilter({ ...userFilter, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    const renderAppointmentsTab = () => (
        <div className="appointments-section">
            <div className="section-header">
                <h2>Appointments Management</h2>
                <div className="filters">
                    <select
                        value={appointmentFilter.status}
                        onChange={(e) => setAppointmentFilter({ ...appointmentFilter, status: e.target.value, page: 1 })}
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Fee</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.map((appointment) => (
                            <tr key={appointment._id}>
                                <td>{appointment.patientId?.name}</td>
                                <td>{appointment.doctorId?.userId?.name}</td>
                                <td>{new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                                <td>
                                    <span className={`status-badge ${appointment.status}`}>
                                        {appointment.status}
                                    </span>
                                </td>
                                <td>₹{appointment.consultationFee}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {appointmentPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: appointmentPages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={appointmentFilter.page === i + 1 ? 'active' : ''}
                            onClick={() => setAppointmentFilter({ ...appointmentFilter, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    const renderBillsTab = () => (
        <div className="bills-section">
            <div className="section-header">
                <h2>Billing Management</h2>
                <div className="filters">
                    <select
                        value={billFilter.paymentStatus}
                        onChange={(e) => setBillFilter({ ...billFilter, paymentStatus: e.target.value, page: 1 })}
                    >
                        <option value="">All Payment Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Partially Paid">Partially Paid</option>
                    </select>
                </div>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Bill #</th>
                            <th>Patient</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Method</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bills.map((bill) => (
                            <tr key={bill._id}>
                                <td>{bill.billNumber}</td>
                                <td>{bill.patientId?.name}</td>
                                <td>₹{bill.finalAmount}</td>
                                <td>
                                    <span className={`status-badge ${bill.paymentStatus.toLowerCase()}`}>
                                        {bill.paymentStatus}
                                    </span>
                                </td>
                                <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                                <td>{bill.paymentMethod}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {billPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: billPages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={billFilter.page === i + 1 ? 'active' : ''}
                            onClick={() => setBillFilter({ ...billFilter, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    const renderRecordsTab = () => (
        <div className="records-section">
            <div className="section-header">
                <h2>Medical Records</h2>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Diagnosis</th>
                            <th>Prescription</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((record) => (
                            <tr key={record._id}>
                                <td>{new Date(record.visitDate).toLocaleDateString()}</td>
                                <td>{record.patientId?.name}</td>
                                <td>{record.doctorId?.userId?.name}</td>
                                <td>{record.diagnosis}</td>
                                <td>{record.prescription?.length} items</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {recordPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: recordPages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={recordFilter.page === i + 1 ? 'active' : ''}
                            onClick={() => setRecordFilter({ ...recordFilter, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    if (loading && !stats) {
        return (
            <div className="flex-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            {showCreateModal && renderCreateModal()}
            <div className="container">
                <div className="page-header fade-in">
                    <h1>Admin Dashboard</h1>
                    <p>Complete hospital management and analytics</p>
                </div>

                <div className="tabs fade-in">
                    <button
                        className={activeTab === 'stats' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('stats')}
                    >
                        📊 Statistics
                    </button>
                    <button
                        className={activeTab === 'doctors' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('doctors')}
                    >
                        👨‍⚕️ Doctors
                    </button>
                    <button
                        className={activeTab === 'users' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('users')}
                    >
                        👥 Users
                    </button>
                    <button
                        className={activeTab === 'appointments' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('appointments')}
                    >
                        📅 Appointments
                    </button>
                    <button
                        className={activeTab === 'billing' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('billing')}
                    >
                        💰 Billing
                    </button>
                    <button
                        className={activeTab === 'records' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('records')}
                    >
                        📂 Records
                    </button>
                </div>

                <div className="tab-content fade-in">
                    {activeTab === 'stats' && renderStatsTab()}
                    {activeTab === 'doctors' && renderDoctorsTab()}
                    {activeTab === 'users' && renderUsersTab()}
                    {activeTab === 'appointments' && renderAppointmentsTab()}
                    {activeTab === 'billing' && renderBillsTab()}
                    {activeTab === 'records' && renderRecordsTab()}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
