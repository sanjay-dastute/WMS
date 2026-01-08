const { Worker, Shift, PerformanceLog } = require('../models/Labor');

// --- WORKER MANAGEMENT ---
const createWorker = async (req, res) => {
    try {
        const worker = await Worker.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(worker);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getWorkers = async (req, res) => {
    try {
        const workers = await Worker.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(workers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- SHIFT MANAGEMENT ---
const createShift = async (req, res) => {
    try {
        const shift = await Shift.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(shift);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getShifts = async (req, res) => {
    try {
        const shifts = await Shift.find({ tenantId: req.headers['x-tenant-id'] }).populate('assignedWorkers');
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const assignToShift = async (req, res) => {
    const { shiftId, workerIds } = req.body;
    try {
        const shift = await Shift.findById(shiftId);
        if (!shift) return res.status(404).json({ message: 'Shift not found' });

        shift.assignedWorkers = [...new Set([...shift.assignedWorkers, ...workerIds])]; // Unique add
        await shift.save();

        // Update Workers
        await Worker.updateMany(
            { _id: { $in: workerIds } },
            { $set: { currentShiftId: shiftId } }
        );

        res.json(shift);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- ANALYTICS ---
const logPerformance = async (req, res) => {
    try {
        // usually called internally or via "End Shift" trigger
        const log = await PerformanceLog.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.json(log);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getLeaderboard = async (req, res) => {
    try {
        // Aggregate picks for the day
        // Simplified: just return all logs populated
        const logs = await PerformanceLog.find({ tenantId: req.headers['x-tenant-id'] })
            .populate('workerId')
            .sort({ picksPerHour: -1 })
            .limit(10);

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createWorker,
    getWorkers,
    createShift,
    getShifts,
    assignToShift,
    logPerformance,
    getLeaderboard
};
