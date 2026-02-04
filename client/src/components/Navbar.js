import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();

    const getDashboardLink = () => {
        if (!user) return '/';
        if (user.role === 'admin') return '/admin';
        if (user.role === 'doctor') return '/doctor-dashboard';
        return '/dashboard';
    };

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <Link to="/" className="navbar-brand">
                        <span className="brand-icon">🏥</span>
                        <span className="brand-text">HealthCare</span>
                    </Link>

                    <div className="navbar-links">
                        <Link to="/" className="nav-link">Home</Link>
                        <Link to="/doctors" className="nav-link">Find Doctors</Link>
                        <Link to="/chatbot" className="nav-link">AI Assistant</Link>

                        {isAuthenticated ? (
                            <>
                                <Link to={getDashboardLink()} className="nav-link">Dashboard</Link>
                                <div className="nav-user">
                                    <span className="user-name">👤 {user?.name}</span>
                                    <button onClick={logout} className="btn btn-outline btn-sm">Logout</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                                <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
