const { IntegrationConfig, IntegrationLog } = require('../models/Integration');
const axios = require('axios');

// Service URLs
const ORDERS_SERVICE = 'http://orders-service:4003/api/orders';

// --- CONFIGURATION ---
const createIntegration = async (req, res) => {
    try {
        const config = await IntegrationConfig.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(config);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getIntegrations = async (req, res) => {
    try {
        const configs = await IntegrationConfig.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(configs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- ACTION: TRIGGER SYNC ---
const triggerSync = async (req, res) => {
    const { integrationId } = req.body;
    try {
        const config = await IntegrationConfig.findById(integrationId);
        if (!config) return res.status(404).json({ message: 'Integration not found' });

        // MOCK: Simulate fetching orders from Shopify/WooCommerce
        const mockExternalOrders = [
            { customerName: "John Doe (Shopify)", items: [{ sku: "SKU-ABC", qty: 2 }] },
            { customerName: "Jane Smith (Shopify)", items: [{ sku: "SKU-XYZ", qty: 1 }] }
        ];

        // Process: Push to Orders Service
        let syncedCount = 0;
        for (const order of mockExternalOrders) {
            try {
                await axios.post(`${ORDERS_SERVICE}`, {
                    customerName: order.customerName,
                    items: order.items,
                    source: config.provider // Tag origin
                }, { headers: { 'x-tenant-id': req.headers['x-tenant-id'] } });
                syncedCount++;
            } catch (e) {
                console.error("Failed to sync order", e.message);
            }
        }

        // Log Event
        config.lastSync = new Date();
        await config.save();

        await IntegrationLog.create({
            tenantId: req.headers['x-tenant-id'],
            integrationId: config._id,
            type: 'OutboundSync',
            status: 'Success',
            message: `Synced ${syncedCount} orders from ${config.provider}`
        });

        res.json({ message: 'Sync Complete', syncedCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLogs = async (req, res) => {
    try {
        const logs = await IntegrationLog.find({ tenantId: req.headers['x-tenant-id'] }).sort({ createdAt: -1 }).limit(20);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    createIntegration,
    getIntegrations,
    triggerSync,
    getLogs
};
