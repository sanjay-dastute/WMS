const mongoose = require('mongoose');

// --- ASN (Purchase Order) Schema ---
const asnSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    asnNumber: { type: String, required: true, unique: true },
    supplier: String,
    status: { type: String, enum: ['Pending', 'In-Transit', 'Receiving', 'Received', 'Cancelled'], default: 'Pending' },
    expectedDate: Date,
    items: [{
        sku: { type: String, required: true },
        expectedQty: { type: Number, required: true },
        receivedQty: { type: Number, default: 0 },
        damagedQty: { type: Number, default: 0 }
    }]
}, { timestamps: true });

// --- Putaway Task Schema ---
const putawayTaskSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    asnId: { type: mongoose.Schema.Types.ObjectId, ref: 'ASN', required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true },
    suggestedLocation: { type: String, required: true }, // Encoded Location Code
    actualLocation: String, // Filled when confirmed
    assignedTo: String, // Worker User ID
    status: { type: String, enum: ['Pending', 'Assigned', 'Completed', 'Flagged'], default: 'Pending' }
}, { timestamps: true });

const ASN = mongoose.model('ASN', asnSchema);
const PutawayTask = mongoose.model('PutawayTask', putawayTaskSchema);

module.exports = { ASN, PutawayTask };
