import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorAPI } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import './DoctorsPage.css';

const DoctorsPage = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        specialization: '',
        city: '',
        search: '',
    });

    useEffect(() => {
        fetchDoctors();
        fetchSpecializations();
    }, [filters]);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const response = await doctorAPI.getAll(filters);
            setDoctors(response.data.doctors);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSpecializations = async () => {
        try {
            const response = await doctorAPI.getSpecializations();
            setSpecializations(response.data.specializations);
        } catch (error) {
            console.error('Error fetching specializations:', error);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleBookAppointment = (doctor) => {
        navigate(`/book-appointment/${doctor._id}`);
    };

    return (
        <div className="doctors-page">
            <div className="container">
                <div className="page-header fade-in">
                    <h1>Find Doctors</h1>
                    <p>Browse our network of verified medical professionals</p>
                </div>

                <div className="filters-section fade-in">
                    <input
                        type="text"
                        name="search"
                        className="form-input"
                        placeholder="🔍 Search by name, specialization, or hospital..."
                        value={filters.search}
                        onChange={handleFilterChange}
                    />

                    <select
                        name="specialization"
                        className="form-select"
                        value={filters.specialization}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Specializations</option>
                        {specializations.map((spec) => (
                            <option key={spec} value={spec}>
                                {spec}
                            </option>
                        ))}
                    </select>

                    <input
                        type="text"
                        name="city"
                        className="form-input"
                        placeholder="📍 City"
                        value={filters.city}
                        onChange={handleFilterChange}
                    />
                </div>

                {loading ? (
                    <div className="flex-center" style={{ minHeight: '400px' }}>
                        <div className="spinner"></div>
                    </div>
                ) : doctors.length > 0 ? (
                    <>
                        <div className="results-count">
                            <p>Found {doctors.length} doctors</p>
                        </div>
                        <div className="doctors-grid">
                            {doctors.map((doctor) => (
                                <DoctorCard
                                    key={doctor._id}
                                    doctor={doctor}
                                    onBookAppointment={handleBookAppointment}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="no-results">
                        <div className="no-results-icon">🔍</div>
                        <h3>No doctors found</h3>
                        <p>Try adjusting your search filters</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorsPage;
