const mongoose = require('mongoose');

// --- Warehouse Schema ---
const warehouseSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true }, // e.g., WH-NY-01
    address: {
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String
    }
}, { timestamps: true });

// --- Location Schema ---
const locationSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    code: { type: String, required: true }, // Encoded: ZN-01-A-05
    zone: { type: String, required: true },
    aisle: String,
    rack: String,
    shelf: String,
    bin: String,
    type: { type: String, enum: ['Picking', 'Storage', 'Receiving', 'Shipping', 'Quarantine'], default: 'Storage' },
    status: { type: String, enum: ['Active', 'Inactive', 'Blocked'], default: 'Active' },
    capacity: {
        maxWeight: Number,
        maxVolume: Number
    }
}, { timestamps: true });

// --- Product (SKU) Schema ---
const productSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    sku: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    category: String,
    uom: { type: String, default: 'EA' }, // Unit of Measure

    // Physical Attributes
    dimensions: {
        length: Number,
        width: Number,
        height: Number,
        unit: { type: String, default: 'cm' }
    },
    weight: {
        value: Number,
        unit: { type: String, default: 'kg' }
    },

    // Compliance & Storage Rules
    isHazmat: { type: Boolean, default: false },
    hazmatClass: String,
    requiresColdChain: { type: Boolean, default: false },
    storageTemperature: { min: Number, max: Number },

    // Velocity & ABC
    abcClass: { type: String, enum: ['A', 'B', 'C', 'None'], default: 'None' },
    reorderPoint: { type: Number, default: 0 },
    safetyStock: { type: Number, default: 0 }
}, { timestamps: true });

const Warehouse = mongoose.model('Warehouse', warehouseSchema);
const Location = mongoose.model('Location', locationSchema);
const Product = mongoose.model('Product', productSchema);

module.exports = { Warehouse, Location, Product };
