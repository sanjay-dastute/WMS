const mongoose = require('mongoose');

// --- Historical Metric Snapshot ---
// Used for Trend Analysis (e.g., "Orders per Day last 30 days")
const metricSnapshotSchema = new mongoose.Schema({
    tenantId: { type: String, required: true, index: true },
    date: { type: Date, default: Date.now },
    type: { type: String, required: true }, // 'InboundVolume', 'OrderVolume', 'PickingAccuracy'
    value: Number,
    metadata: Object // Extra context (e.g. Zone ID)
}, { timestamps: true });

// --- Report Configuration ---
const reportSchema = new mongoose.Schema({
    tenantId: { type: String, required: true },
    name: String,
    type: { type: String, enum: ['Inventory', 'Sales', 'Labor', 'Custom'], default: 'Custom' },
    filters: Object, // JSON logic for filtering
    schedule: { type: String, enum: ['None', 'Daily', 'Weekly'], default: 'None' },
    lastRun: Date
}, { timestamps: true });

const MetricSnapshot = mongoose.model('MetricSnapshot', metricSnapshotSchema);
const Report = mongoose.model('Report', reportSchema);

module.exports = { MetricSnapshot, Report };
