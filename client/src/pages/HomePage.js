import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

const HomePage = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content fade-in">
                        <h1 className="hero-title">
                            Find the Best Doctors,<br />
                            <span className="gradient-text">Book Appointments Instantly</span>
                        </h1>
                        <p className="hero-subtitle">
                            Get expert medical guidance with our AI assistant and connect with qualified doctors for online or in-person consultations
                        </p>
                        <div className="hero-buttons">
                            <Link to="/chatbot" className="btn btn-primary btn-lg">
                                🤖 Try AI Assistant
                            </Link>
                            <Link to="/doctors" className="btn btn-outline btn-lg">
                                👨‍⚕️ Find Doctors
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features">
                <div className="container">
                    <h2 className="section-title">Why Choose HealthCare?</h2>
                    <div className="grid grid-3">
                        <div className="feature-card">
                            <div className="feature-icon">🤖</div>
                            <h3>AI-Powered Assistant</h3>
                            <p>Get instant symptom analysis and doctor recommendations powered by advanced AI</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">👨‍⚕️</div>
                            <h3>Verified Doctors</h3>
                            <p>All doctors are verified and approved by our admin team for your safety</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">📅</div>
                            <h3>Easy Booking</h3>
                            <p>Book appointments in seconds with our streamlined booking system</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">💻</div>
                            <h3>Online & In-Person</h3>
                            <p>Choose between online video consultations or in-person hospital visits</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">💰</div>
                            <h3>Transparent Pricing</h3>
                            <p>See consultation fees upfront with no hidden charges</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">⭐</div>
                            <h3>Reviews & Ratings</h3>
                            <p>Make informed decisions with real patient reviews and ratings</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="how-it-works">
                <div className="container">
                    <h2 className="section-title">How It Works</h2>
                    <div className="steps">
                        <div className="step">
                            <div className="step-number">1</div>
                            <h3>Describe Symptoms</h3>
                            <p>Tell our AI assistant about your symptoms</p>
                        </div>
                        <div className="step">
                            <div className="step-number">2</div>
                            <h3>Get Recommendations</h3>
                            <p>Receive doctor specialization suggestions</p>
                        </div>
                        <div className="step">
                            <div className="step-number">3</div>
                            <h3>Choose Doctor</h3>
                            <p>Browse and select from verified doctors</p>
                        </div>
                        <div className="step">
                            <div className="step-number">4</div>
                            <h3>Book Appointment</h3>
                            <p>Schedule your consultation instantly</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Get Started?</h2>
                        <p>Join thousands of patients who trust HealthCare for their medical needs</p>
                        {!isAuthenticated && (
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Sign Up Now
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
