const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },

    // Batch/Lot Tracking
    batchNumber: { type: String },
    serialNumber: { type: String },
    expiryDate: { type: Date },

    // Quantities
    quantityOnHand: { type: Number, required: true, default: 0 },
    quantityAllocated: { type: Number, required: true, default: 0 }, // Reserved for orders
    quantityAvailable: { type: Number, default: 0 }, // Calculated virtual field usually, but stored for speed query

    status: { type: String, enum: ['Available', 'Quarantine', 'Damaged', 'Hold'], default: 'Available' }
}, { timestamps: true });

// Pre-save calc for Available
inventorySchema.pre('save', function (next) {
    this.quantityAvailable = this.quantityOnHand - this.quantityAllocated;
    next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
