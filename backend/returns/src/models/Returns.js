const mongoose = require('mongoose');

// --- Return Item Schema ---
const returnItemSchema = new mongoose.Schema({
    sku: { type: String, required: true },
    quantity: { type: Number, required: true },
    reason: { type: String, enum: ['Damaged', 'WrongItem', 'Defective', 'NoLongerNeeded'], default: 'NoLongerNeeded' },

    // Inspection Details
    condition: { type: String, enum: ['New', 'OpenBox', 'Damaged', 'Destroyed'], default: 'New' },
    notes: String,

    // Disposition
    disposition: { type: String, enum: ['Pending', 'Restock', 'Refurbish', 'Scrap', 'VendorReturn'], default: 'Pending' }
});

// --- RMA Schema ---
const rmaSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    rmaNumber: { type: String, required: true, unique: true },
    orderId: { type: String, required: true }, // Ref to Order
    customerEmail: String,

    status: { type: String, enum: ['Requested', 'Approved', 'Received', 'Completed', 'Rejected'], default: 'Requested' },
    items: [returnItemSchema],

    returnLabelUrl: String
}, { timestamps: true });

const RMA = mongoose.model('RMA', rmaSchema);

module.exports = { RMA };
