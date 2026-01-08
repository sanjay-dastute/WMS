const mongoose = require('mongoose');

// --- Tenant Settings (SaaS) ---
const tenantSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    domain: String, // e.g., company.wms-saas.com

    // Branding
    theme: {
        primaryColor: { type: String, default: '#3B82F6' },
        logoUrl: String
    },

    // Config
    timezone: { type: String, default: 'UTC' },
    language: { type: String, default: 'en' },

    // Billing
    plan: { type: String, enum: ['Free', 'Professional', 'Enterprise'], default: 'Free' },
    status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' }
}, { timestamps: true });

// --- Business Rules (No-Code Config) ---
const ruleSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    name: { type: String, required: true }, // e.g. "VIP Allocation Strategy"
    context: { type: String, enum: ['Allocation', 'Putaway', 'Picking'], required: true },

    // Logic (Stored as JSON for flexibility)
    conditions: Object, // e.g. { "customerTier": "VIP" }
    actions: Object, // e.g. { "priority": "High", "warehouse": "WH-01" }

    isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Tenant = mongoose.model('Tenant', tenantSchema);
const Rule = mongoose.model('Rule', ruleSchema);

module.exports = { Tenant, Rule };
