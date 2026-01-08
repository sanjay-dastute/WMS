const { AuditLog } = require('../models/Audit');

// --- LOGGING ---
const logEvent = async (req, res) => {
    try {
        const log = await AuditLog.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(log);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- RETRIEVAL & COMPLIANCE ---
const getLogs = async (req, res) => {
    try {
        const { resource, userId, severity, fromDate, toDate } = req.query;

        let query = { tenantId: req.headers['x-tenant-id'] };

        // Filters
        if (resource) query.resource = resource;
        if (userId) query.userId = new RegExp(userId, 'i');
        if (severity) query.severity = severity;
        if (fromDate || toDate) {
            query.createdAt = {};
            if (fromDate) query.createdAt.$gte = new Date(fromDate);
            if (toDate) query.createdAt.$lte = new Date(toDate);
        }

        const logs = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .limit(100); // Pagination in real app

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getComplianceReport = async (req, res) => {
    // Mock Compliance Summary
    try {
        const stats = await AuditLog.aggregate([
            { $match: { tenantId: req.headers['x-tenant-id'] } },
            { $group: { _id: "$action", count: { $sum: 1 } } }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    logEvent,
    getLogs,
    getComplianceReport
};
