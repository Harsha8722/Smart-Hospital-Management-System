const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
    billNumber: {
        type: String,
        required: true,
        unique: true
    },
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: true
    },
    consultationFee: {
        type: Number,
        required: true,
        min: 0
    },
    labTestCharges: [{
        testName: String,
        amount: Number
    }],
    medicineCharges: [{
        medicineName: String,
        quantity: Number,
        amount: Number
    }],
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    finalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Partially Paid', 'Refunded'],
        default: 'Pending'
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Insurance'],
        default: 'Cash'
    },
    paymentDate: {
        type: Date
    },
    generatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Receptionist or Admin
        required: true
    },
    notes: {
        type: String
    }
}, {
    timestamps: true
});

// Auto-generate bill number before saving
// Format: BILL-YYYYMMDD-XXXX (random 4 digits)
billSchema.pre('validate', function (next) {
    if (!this.billNumber) {
        const date = new Date();
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(1000 + Math.random() * 9000);
        this.billNumber = `BILL-${yyyy}${mm}${dd}-${random}`;
    }
    next();
});

module.exports = mongoose.model('Bill', billSchema);
