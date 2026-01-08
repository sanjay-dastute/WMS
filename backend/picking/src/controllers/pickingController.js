const { Wave, PickTask } = require('../models/Picking');
const axios = require('axios');

// Internal Service URLs
const ORDERS_SERVICE_URL = 'http://orders-service:4003/api/orders';

// --- WAVE MANAGEMENT ---
const createWave = async (req, res) => {
    try {
        // In a real app, this would query Orders Service for all status='Allocated'
        // For POC, we accept a list of orderIds coming from the UI
        const { orderIds } = req.body;

        const wave = await Wave.create({
            tenantId: req.headers['x-tenant-id'],
            waveNumber: `WAVE-${Date.now()}`,
            orders: orderIds.map(id => ({ orderId: id })), // Simplified
            status: 'Created'
        });

        res.status(201).json(wave);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const releaseWave = async (req, res) => {
    const { waveId } = req.body;

    try {
        const wave = await Wave.findById(waveId);
        if (!wave) return res.status(404).json({ message: 'Wave not found' });

        // 1. Fetch Order Details (to get items)
        // Mocking the Items here because we didn't store full items in Wave
        // Real implementation: calls GET /orders/:id for each order

        // Simplified Logic: Generate 1 mock task per order for demo
        const tasks = [];

        // Assume we know the orders. 
        // We will generate tasks based on a Mock Inventory Map
        for (const orderRef of wave.orders) {
            tasks.push({
                tenantId: wave.tenantId,
                waveId: wave._id,
                orderId: orderRef.orderId,
                sku: 'ITEM-101', // Placeholder
                productName: 'Wireless Mouse',
                quantityRequired: 2,
                location: 'ZN-01-A-01',
                status: 'Pending',
                pathSequence: 1
            });
            tasks.push({
                tenantId: wave.tenantId,
                waveId: wave._id,
                orderId: orderRef.orderId,
                sku: 'ITEM-102', // Placeholder
                productName: 'Mechanical Keyboard',
                quantityRequired: 1,
                location: 'ZN-01-B-05',
                status: 'Pending',
                pathSequence: 2
            });
        }

        await PickTask.insertMany(tasks);

        wave.status = 'Released';
        await wave.save();

        res.json({ message: 'Wave Released. Tasks Generated.', tasksCount: tasks.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTasks = async (req, res) => {
    try {
        const tasks = await PickTask.find({ tenantId: req.headers['x-tenant-id'] }).sort({ pathSequence: 1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- MOBILE WORKER ACTIONS ---
const confirmPick = async (req, res) => {
    const { taskId, quantityPicked } = req.body;

    try {
        const task = await PickTask.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        task.quantityPicked = quantityPicked;
        if (quantityPicked >= task.quantityRequired) {
            task.status = 'Completed';
        } else {
            task.status = 'ShortPick'; // Exception
        }
        await task.save();

        // Check if all tasks in Wave are done? (Omitted for brevity)

        res.json({ message: 'Pick Confirmed', task });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getWaves = async (req, res) => {
    try {
        const waves = await Wave.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(waves);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createWave,
    releaseWave,
    getTasks,
    confirmPick,
    getWaves
};
