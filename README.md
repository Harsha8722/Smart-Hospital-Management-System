# 🏥 Smart Hospital Management System

> **A comprehensive full-stack healthcare platform facilitating doctor-patient interactions, hospital administration, and AI-driven medical analysis.**

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Node.js](https://img.shields.io/badge/Node.js-v14%2B-green.svg) ![React](https://img.shields.io/badge/React-v18-cyan.svg) ![MongoDB](https://img.shields.io/badge/MongoDB-v4.4%2B-green.svg)

## 🚀 Project Overview

This project is a robust **Smart Hospital Management System** designed to bridge the gap between patients, doctors, and hospital administrators. It features a unified platform for appointment booking, medical record management, automatic billing, and AI-powered symptom analysis.

### Key Objectives
- **Centralized Management**: Single Admin Dashboard to manage Users, Doctors, Appointments, Billing, and Records.
- **AI Integration**: AI Chatbot for preliminary symptom analysis and doctor recommendation using rule-based logic (with Gemini API integration ready).
- **Patient Care**: Digital medical records, online/offline consultation choices, and automated appointment reminders.
- **Role-Based Access**: Secure portals for Admins, Doctors, Receptionists, and Patients.

---

## 🛠️ Technology Stack

| Component | Technologies |
|-----------|--------------|
| **Backend** | Node.js, Express.js, JWT, Bcrypt |
| **Database** | MongoDB, Mongoose |
| **Frontend** | React.js, Context API, Axios, CSS3 |
| **Tools** | Git, NPM, VS Code |

---

## ✨ Key Features

### 1. 🤖 AI-Powered Chatbot
- **Symptom Analysis**: Analyzes user inputs to categorize severity (Minor, Moderate, Serious).
- **Doctor Recommendation**: Suggests relevant specializations based on symptoms.
- **Fee Estimation**: Provides estimated cost ranges for consultations.

### 2. 👑 Comprehensive Admin Dashboard
- **Stats Overview**: Real-time metrics on revenue, patients, and appointments.
- **Doctor Management**: Approval workflow for new doctor registrations, deletion capabilities.
- **User Management**: Role-based filtering (Patient/Doctor/Receptionist/Admin) and account control.
- **Billing System**: View and track all generated invoices and payment statuses.
- **Medical Records**: Centralized view of patient history and prescriptions.
- **Direct Creation**: Admin can directly create Doctors and Users from the dashboard.

### 3. 📅 Appointment System
- **Booking**: Patients can book Online or In-Person slots on specific dates.
- **Status Tracking**: Pending -> Confirmed -> Completed/Cancelled.
- **History**: Patients and Doctors can view past and upcoming appointments.

### 4. � Billing & Records
- **Automated Billing**: Generates unique bill numbers and tracks payment methods.
- **Digital Prescriptions**: Doctors can create records with diagnosis, medicines, and dosage instructions.

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14+)
- MongoDB (running locally or cloud)

### 1. Clone the Repository
```bash
git clone <repository_url>
cd doctor_recommend
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Configure Environment Questions
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/doctor_appointment
JWT_SECRET=your_super_secret_key_123
NODE_ENV=development
```

### 4. Start the Application
```bash
# Run both Backend and Frontend concurrently
npm run dev
```

The app will launch at `http://localhost:3000` (Frontend) and `http://localhost:5000` (Backend).

---

## 👤 Default Roles & Access

| Role | Capabilities | How to Access |
|------|--------------|---------------|
| **Patient** | Book appointments, use Chatbot | Sign Up as "Patient" |
| **Doctor** | Manage appointments, View Earnings | Sign Up as "Doctor" (requires approval) |
| **Admin** | Approve doctors, View Stats, Manage Users | Sign Up as "Admin" |
| **Receptionist**| Manage queue (future scope) | Sign Up as "Receptionist" |

---

## 🔑 API Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| **POST** | `/api/auth/register` | Register new user/doctor/admin |
| **POST** | `/api/auth/login` | Login user |
| **GET** | `/api/doctors` | Get all approved doctors |
| **POST** | `/api/appointments` | Book an appointment |
| **GET** | `/api/admin/stats` | Get admin dashboard stats |
| **POST** | `/api/chatbot/analyze` | AI symptom analysis |

---

## 🔮 Future Enhancements
- **Google Gemini API**: Upgrade chatbot to LLM-based conversations.
- **File Uploads**: AWS S3 integration for medical reports.
- **Email Notifications**: Automated email alerts for bookings.
- **Payment Gateway**: Stripe/Razorpay integration.

---

## 👨‍💻 Author
Developed with ❤️ by **Harsha**.

*This project is open-source and available for educational purposes.*
