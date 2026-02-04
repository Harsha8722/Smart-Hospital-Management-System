import React, { useState, useEffect } from 'react';
import { appointmentAPI } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import './DashboardPage.css';

const DashboardPage = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await appointmentAPI.getAll();
            setAppointments(response.data.appointments);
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
                    <h1>My Appointments</h1>
                    <p>View and manage your medical appointments</p>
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
                                showActions={false}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="no-data">
                        <div className="no-data-icon">📅</div>
                        <h3>No appointments yet</h3>
                        <p>Book your first appointment with a doctor</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
