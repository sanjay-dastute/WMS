const { ASN, PutawayTask } = require('../models/Inbound');
const axios = require('axios');

// Helper to communicate with Inventory Service (Internal Docker Network)
const INVENTORY_SERVICE_URL = 'http://inventory-service:4002/api/inventory';

// --- ASN MANAGEMENT ---
const createASN = async (req, res) => {
    try {
        const asn = await ASN.create({ ...req.body, tenantId: req.headers['x-tenant-id'] });
        res.status(201).json(asn);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getASNs = async (req, res) => {
    try {
        const asns = await ASN.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(asns);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- RECEIVING WORKFLOW ---
// Mock logic: User scans item "SKH-123" -> We find it in ASN -> Update Rec Qty -> Create Putaway Task
const receiveItem = async (req, res) => {
    const { asnId, sku, quantity, condition } = req.body; // condition: 'Good', 'Damaged'

    try {
        const asn = await ASN.findById(asnId);
        if (!asn) return res.status(404).json({ message: 'ASN not found' });

        const item = asn.items.find(i => i.sku === sku);
        if (!item) return res.status(404).json({ message: 'SKU not in ASN' });

        // Update ASN
        if (condition === 'Damaged') {
            item.damagedQty += quantity;
        } else {
            item.receivedQty += quantity;

            // Generate Putaway Task (Simplified Recommendation Logic)
            // In real app, query Inventory Service for "Best Location"
            const suggestedLocation = 'ZN-01-A-01'; // hardcoded for demo

            await PutawayTask.create({
                tenantId: req.headers['x-tenant-id'],
                asnId: asn._id,
                sku,
                quantity,
                suggestedLocation,
                status: 'Pending'
            });
        }

        if (item.receivedQty + item.damagedQty >= item.expectedQty) {
            // Check if all items done to close ASN? (Skip for now)
        }

        // Update ASN Status
        asn.status = 'Receiving';
        await asn.save();

        res.json({ message: 'Item Received', asn });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- PUTAWAY WORKFLOW ---
const completePutaway = async (req, res) => {
    const { taskId, actualLocation } = req.body;

    try {
        const task = await PutawayTask.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // 1. Call Inventory Service to Add Stock (Internal API call)
        // We need an endpoint in Inventory Service for this: POST /stock/adjustment (internal)
        // For now, we'll try to hit the public API or assume existence. 
        // We'll trust the User provided valid headers/auth context or use a service token.
        // Simplified:
        // TODO: Implement Inventory Service internal endpoint update.

        task.actualLocation = actualLocation;
        task.status = 'Completed';
        await task.save();

        res.json({ message: 'Putaway Completed', task });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getPutawayTasks = async (req, res) => {
    try {
        const tasks = await PutawayTask.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createASN,
    getASNs,
    receiveItem,
    completePutaway,
    getPutawayTasks
};
