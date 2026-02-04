import React, { useState, useEffect } from 'react';
import { appointmentAPI } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import './DashboardPage.css';

const DoctorDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, earnings: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await appointmentAPI.getAll();
            const appts = response.data.appointments;
            setAppointments(appts);

            // Calculate stats
            const stats = {
                total: appts.length,
                pending: appts.filter(a => a.status === 'pending').length,
                completed: appts.filter(a => a.status === 'completed').length,
                earnings: appts.filter(a => a.status === 'completed' && a.paymentStatus === 'paid')
                    .reduce((sum, a) => sum + a.consultationFee, 0)
            };
            setStats(stats);
        } catch (error) {
            console.error('Error fetching appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateAppointment = async (id, data) => {
        try {
            await appointmentAPI.update(id, data);
            fetchAppointments();
        } catch (error) {
            console.error('Error updating appointment:', error);
        }
    };

    return (
        <div className="dashboard-page">
            <div className="container">
                <div className="page-header fade-in">
                    <h1>Doctor Dashboard</h1>
                    <p>Manage your appointments and track earnings</p>
                </div>

                <div className="stats-grid fade-in">
                    <div className="stat-card">
                        <div className="stat-icon">📅</div>
                        <div className="stat-info">
                            <p className="stat-label">Total Appointments</p>
                            <p className="stat-value">{stats.total}</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">⏳</div>
                        <div className="stat-info">
                            <p className="stat-label">Pending</p>
                            <p className="stat-value">{stats.pending}</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-info">
                            <p className="stat-label">Completed</p>
                            <p className="stat-value">{stats.completed}</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">💰</div>
                        <div className="stat-info">
                            <p className="stat-label">Total Earnings</p>
                            <p className="stat-value">₹{stats.earnings.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex-center" style={{ minHeight: '400px' }}>
                        <div className="spinner"></div>
                    </div>
                ) : appointments.length > 0 ? (
                    <div className="appointments-list">
                        {appointments.map((appointment) => (
                            <AppointmentCard
                                key={appointment._id}
                                appointment={appointment}
                                onUpdate={handleUpdateAppointment}
                                showActions={true}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="no-data">
                        <div className="no-data-icon">📅</div>
                        <h3>No appointments yet</h3>
                        <p>Patients will be able to book appointments with you</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
