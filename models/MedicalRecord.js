const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment'
    },
    visitDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    diagnosis: {
        type: String,
        required: true
    },
    symptoms: {
        type: String
    },
    prescription: [{
        medicineName: { type: String, required: true },
        dosage: { type: String, required: true }, // e.g., "500mg"
        frequency: { type: String, required: true }, // e.g., "1-0-1"
        duration: { type: String, required: true }, // e.g., "5 days"
        instructions: String // e.g., "After food"
    }],
    vitalSigns: {
        temperature: String, // e.g., "98.6 F"
        bloodPressure: String, // e.g., "120/80"
        heartRate: String, // e.g., "72 bpm"
        weight: String, // e.g., "70 kg"
        spO2: String // e.g., "98%"
    },
    testReports: [{
        reportName: String,
        fileUrl: String, // URL to uploaded file
        reportType: String, // PDF, Image, etc.
        uploadDate: { type: Date, default: Date.now }
    }],
    notes: {
        type: String // Private notes for doctor
    },
    followUpRequired: {
        type: Boolean,
        default: false
    },
    followUpDate: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
