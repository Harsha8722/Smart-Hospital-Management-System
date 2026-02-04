import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// Doctor API
export const doctorAPI = {
    getAll: (params) => api.get('/doctors', { params }),
    getById: (id) => api.get(`/doctors/${id}`),
    updateProfile: (data) => api.put('/doctors/profile', data),
    getSpecializations: () => api.get('/doctors/specializations/list'),
};

// Appointment API
export const appointmentAPI = {
    create: (data) => api.post('/appointments', data),
    getAll: () => api.get('/appointments'),
    getById: (id) => api.get(`/appointments/${id}`),
    update: (id, data) => api.put(`/appointments/${id}`, data),
    cancel: (id) => api.delete(`/appointments/${id}`),
};

// Chatbot API
export const chatbotAPI = {
    analyze: (data) => api.post('/chatbot/analyze', data),
    recommendDoctors: (data) => api.post('/chatbot/recommend-doctors', data),
    getDoctorEarnings: (params) => api.get('/chatbot/doctor-earnings', { params }),
};

// Admin API
export const adminAPI = {
    getStats: () => api.get('/admin/stats'),
    // Doctors management
    getAllDoctors: (params) => api.get('/admin/doctors', { params }),
    getPendingDoctors: () => api.get('/admin/doctors/pending'),
    approveDoctor: (id, isApproved) => api.put(`/admin/doctors/${id}/approve`, { isApproved }),
    updateDoctor: (id, data) => api.put(`/admin/doctors/${id}`, data),
    deleteDoctor: (id) => api.delete(`/admin/doctors/${id}`),
    // Users management
    getAllUsers: (params) => api.get('/admin/users', { params }),
    getUserById: (id) => api.get(`/admin/users/${id}`),
    createUser: (data) => api.post('/admin/users', data),
    toggleUser: (id) => api.put(`/admin/users/${id}/toggle`),
    // Appointments management
    getAllAppointments: (params) => api.get('/admin/appointments', { params }),
};

// Billing API
export const billingAPI = {
    create: (data) => api.post('/billing', data),
    getAll: (params) => api.get('/billing', { params }), // Admin/Doctor/Receptionist
    getById: (id) => api.get(`/billing/${id}`),
};

// Medical Records API
export const medicalRecordsAPI = {
    create: (data) => api.post('/medical-records', data),
    getAll: (params) => api.get('/medical-records', { params }), // Admin/Doctor/Receptionist
    getById: (id) => api.get(`/medical-records/${id}`),
};

export default api;
