const mongoose = require('mongoose');

// --- Integration Configuration Schema ---
const integrationConfigSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true }, // "My Shopify Store"
    provider: { type: String, enum: ['Shopify', 'WooCommerce', 'SAP', 'FedEx', 'Slack'], required: true },

    // Credentials (In real app, these should be encrypted)
    credentials: {
        apiKey: String,
        apiSecret: String,
        url: String, // Store URL or Endpoint
        token: String
    },

    settings: {
        syncInventory: { type: Boolean, default: true },
        syncOrders: { type: Boolean, default: true },
        syncFrequency: { type: String, enum: ['Realtime', 'Hourly', 'Daily'], default: 'Hourly' }
    },

    status: { type: String, enum: ['Active', 'Disconnected', 'Error'], default: 'Active' },
    lastSync: Date
}, { timestamps: true });

// --- Integration Log (Audit) ---
const integrationLogSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationConfig' },
    type: { type: String, enum: ['InboundWebhook', 'OutboundSync', 'Error'], required: true },
    status: { type: String, enum: ['Success', 'Failed'], required: true },
    message: String,
    payload: Object // The data synced
}, { timestamps: true });

const IntegrationConfig = mongoose.model('IntegrationConfig', integrationConfigSchema);
const IntegrationLog = mongoose.model('IntegrationLog', integrationLogSchema);

module.exports = { IntegrationConfig, IntegrationLog };
