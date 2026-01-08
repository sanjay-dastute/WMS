const mongoose = require('mongoose');

// --- Immutable Audit Log ---
const auditLogSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    userId: { type: String, required: true }, // "Who"
    action: { type: String, required: true }, // "CreateOrder", "AdjustStock"
    resource: { type: String, required: true }, // "Order", "Inventory"
    resourceId: String, // "ORD-123"

    // "What Changed"
    metadata: {
        oldValue: Object,
        newValue: Object,
        ipAddress: String,
        userAgent: String
    },

    severity: { type: String, enum: ['Info', 'Warning', 'Critical'], default: 'Info' }
}, { timestamps: true }); // "When" is createdAt

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = { AuditLog };
