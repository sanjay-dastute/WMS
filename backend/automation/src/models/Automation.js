const mongoose = require('mongoose');

// --- Robot Fleet Schema ---
const robotSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    robotId: { type: String, required: true, unique: true }, // e.g. "AMR-001"
    name: String,
    type: { type: String, enum: ['AMR', 'AGV', 'Sorter', 'Conveyor', 'Drone'], default: 'AMR' },
    vendor: String, // "MiR", "Locus"

    // Telemetry
    status: { type: String, enum: ['Idle', 'Busy', 'Charging', 'Offline', 'Error'], default: 'Idle' },
    batteryLevel: { type: Number, default: 100 },
    location: { x: Number, y: Number, zone: String }, // Coordinates map
    currentTaskId: String,

    // Maintenance
    lastMaintenance: Date,
    errorCount: { type: Number, default: 0 }
}, { timestamps: true });

// --- Robot Task Schema ---
const robotTaskSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    taskId: { type: String, required: true, unique: true }, // "TSK-001"
    robotId: { type: String }, // Assigned Robot

    type: { type: String, enum: ['Move', 'Pick', 'Put', 'Charge'], required: true },
    priority: { type: String, enum: ['High', 'Normal', 'Low'], default: 'Normal' },

    // Command Details
    data: {
        sourceLocation: String,
        targetLocation: String,
        payloadId: String // e.g. Pallet ID
    },

    status: { type: String, enum: ['Queued', 'Assigned', 'InProgress', 'Completed', 'Failed'], default: 'Queued' }
}, { timestamps: true });

const Robot = mongoose.model('Robot', robotSchema);
const RobotTask = mongoose.model('RobotTask', robotTaskSchema);

module.exports = { Robot, RobotTask };
