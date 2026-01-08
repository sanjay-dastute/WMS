const mongoose = require('mongoose');

// --- Wave Schema ---
const waveSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    waveNumber: { type: String, required: true, unique: true },
    type: { type: String, enum: ['Auto', 'Manual'], default: 'Manual' },
    status: { type: String, enum: ['Created', 'Released', 'InProgress', 'Completed', 'Cancelled'], default: 'Created' },
    orders: [{
        orderId: String, // Ref to Order Service ID
        orderNumber: String
    }],
    priority: { type: String, enum: ['High', 'Normal', 'Low'], default: 'Normal' }
}, { timestamps: true });

// --- Pick Task Schema ---
const pickTaskSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    waveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wave' },
    orderId: { type: String, required: true }, // For verification

    sku: { type: String, required: true },
    productName: String,
    location: { type: String, required: true }, // "ZN-01-A-01"

    quantityRequired: { type: Number, required: true },
    quantityPicked: { type: Number, default: 0 },

    assignedTo: String, // Worker User ID
    status: { type: String, enum: ['Pending', 'Assigned', 'InProgress', 'Completed', 'ShortPick'], default: 'Pending' },

    pathSequence: { type: Number, default: 0 } // For route optimization support
}, { timestamps: true });

const Wave = mongoose.model('Wave', waveSchema);
const PickTask = mongoose.model('PickTask', pickTaskSchema);

module.exports = { Wave, PickTask };
