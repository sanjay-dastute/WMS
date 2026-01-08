const mongoose = require('mongoose');

// --- Order Item Schema ---
const orderItemSchema = new mongoose.Schema({
    sku: { type: String, required: true },
    quantity: { type: Number, required: true },
    allocatedQty: { type: Number, default: 0 },
    status: { type: String, enum: ['Pending', 'Allocated', 'Backordered'], default: 'Pending' }
});

// --- Order Schema ---
const orderSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    source: { type: String, enum: ['Manual', 'Shopify', 'Amazon', 'WooCommerce'], default: 'Manual' },

    // Customer Info
    customer: {
        name: String,
        email: String,
        phone: String,
        address: {
            street: String,
            city: String,
            state: String,
            zip: String,
            country: String
        }
    },

    items: [orderItemSchema],

    // Fulfillment Fields
    assignedWarehouseId: String, // ID from Inventory Service
    status: { type: String, enum: ['Created', 'Processing', 'Allocated', 'Picked', 'Packed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Created' },
    slaLevel: { type: String, enum: ['Standard', 'Express', 'NextDay'], default: 'Standard' },

    totalWeight: Number,
    totalValue: Number

}, { timestamps: true });

// --- Shipment Schema ---
const shipmentSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    carrier: String, // UPS, FedEx
    trackingNumber: String,
    labelUrl: String,
    status: { type: String, enum: ['LabelCreated', 'InTransit', 'Delivered', 'Exception'], default: 'LabelCreated' },
    shippedDate: Date
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
const Shipment = mongoose.model('Shipment', shipmentSchema);

module.exports = { Order, Shipment };
