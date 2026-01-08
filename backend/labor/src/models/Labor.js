const mongoose = require('mongoose');

// --- Worker Profile Schema ---
const workerSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    userId: { type: String, required: true }, // Link to Auth Service User
    name: String,
    role: { type: String, default: 'Associate' },

    // Skills & Certs
    skills: [{ type: String }], // 'Picking', 'Packing', 'Forklift'
    certifications: [{
        name: String,
        expiryDate: Date,
        isValid: Boolean
    }],

    status: { type: String, enum: ['Active', 'OnLeave', 'Inactive'], default: 'Active' },
    currentShiftId: String
}, { timestamps: true });

// --- Shift Schema ---
const shiftSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    name: String, // 'Morning Shift', 'Night Shift'
    startTime: String, // "08:00"
    endTime: String, // "16:00"

    assignedWorkers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Worker' }]
}, { timestamps: true });

// --- Performance Metric Schema ---
const performanceSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
    date: { type: Date, default: Date.now },

    tasksCompleted: { type: Number, default: 0 },
    picksPerHour: { type: Number, default: 0 },
    activeHours: { type: Number, default: 0 },
    errors: { type: Number, default: 0 }
}, { timestamps: true });

const Worker = mongoose.model('Worker', workerSchema);
const Shift = mongoose.model('Shift', shiftSchema);
const PerformanceLog = mongoose.model('PerformanceLog', performanceSchema);

module.exports = { Worker, Shift, PerformanceLog };
