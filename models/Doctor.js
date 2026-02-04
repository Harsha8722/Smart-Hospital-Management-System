const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    specialization: {
        type: String,
        required: true
    },
    qualification: {
        type: String,
        required: true
    },
    experience: {
        type: Number,
        required: true,
        min: 0
    },
    registrationNumber: {
        type: String,
        required: true,
        unique: true
    },
    bio: {
        type: String,
        maxlength: 500
    },
    consultationFee: {
        online: {
            type: Number,
            required: true,
            min: 0
        },
        inPerson: {
            type: Number,
            required: true,
            min: 0
        }
    },
    availability: [{
        day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        slots: [{
            startTime: String,
            endTime: String,
            isBooked: {
                type: Boolean,
                default: false
            }
        }]
    }],
    hospital: {
        name: String,
        address: String,
        city: String,
        state: String
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalRatings: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    isApproved: {
        type: Boolean,
        default: false
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    profileImage: {
        type: String,
        default: ''
    },
    languages: [{
        type: String
    }],
    clinicImages: [{
        type: String
    }],
    videoConsultationLink: {
        type: String
    },
    googleMapsLink: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Virtual field for populated user data
doctorSchema.virtual('user', {
    ref: 'User',
    localField: 'userId',
    foreignField: '_id',
    justOne: true
});

doctorSchema.set('toJSON', { virtuals: true });
doctorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Doctor', doctorSchema);
