const { RMA } = require('../models/Returns');
const axios = require('axios');

// Internal Service URLs
const INVENTORY_SERVICE_URL = 'http://inventory-service:4002/api/inventory';

// --- RMA MANAGEMENT ---
const createRMA = async (req, res) => {
    try {
        const { orderId, items, customerEmail } = req.body;
        // In real app, verify orderId exists in Orders Service

        const rmaNumber = `RMA-${Date.now()}`;

        const rma = await RMA.create({
            tenantId: req.headers['x-tenant-id'],
            rmaNumber,
            orderId,
            customerEmail,
            items, // [{sku, quantity, reason}]
            status: 'Requested',
            returnLabelUrl: 'http://mock-label-url.com/label.pdf'
        });

        res.status(201).json(rma);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getRMAs = async (req, res) => {
    try {
        const rmas = await RMA.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(rmas);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- RECEIVING & DISPOSITION ---
const processDisposition = async (req, res) => {
    const { rmaId, itemId, condition, disposition, notes } = req.body;

    try {
        const rma = await RMA.findById(rmaId);
        if (!rma) return res.status(404).json({ message: 'RMA not found' });

        const item = rma.items.id(itemId);
        if (!item) return res.status(404).json({ message: 'Item not found in RMA' });

        item.condition = condition;
        item.disposition = disposition;
        item.notes = notes;

        // Inventory Effect
        if (disposition === 'Restock') {
            // Logic: Call Inventory Service to increase stock
            // Mock: console.log(`Restocking ${item.sku} quantity ${item.quantity}`);
            // await axios.post(`${INVENTORY_SERVICE_URL}/adjust`, { sku: item.sku, qty: item.quantity, type: 'INC' });
        }

        // Check if all items processed? (Skipped for brevity)
        if (rma.items.every(i => i.disposition !== 'Pending')) {
            rma.status = 'Completed';
        } else {
            rma.status = 'Received';
        }

        await rma.save();

        res.json({ message: 'Disposition Processed', rma });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createRMA,
    getRMAs,
    processDisposition
};
