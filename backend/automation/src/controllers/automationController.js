const { Robot, RobotTask } = require('../models/Automation');
const { publishCommand } = require('../utils/mqtt');

// --- FLEET MANAGEMENT ---
const registerRobot = async (req, res) => {
    try {
        const robot = await Robot.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(robot);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getRobots = async (req, res) => {
    try {
        const robots = await Robot.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(robots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateTelemetry = async (req, res) => {
    const { robotId, batteryLevel, status, location } = req.body;
    try {
        const robot = await Robot.findOne({ robotId, tenantId: req.headers['x-tenant-id'] });
        if (!robot) return res.status(404).json({ message: 'Robot not found' });

        if (batteryLevel !== undefined) robot.batteryLevel = batteryLevel;
        if (status) robot.status = status;
        if (location) robot.location = location;

        await robot.save();
        res.json(robot);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- TASK ORCHESTRATION ---
const createTask = async (req, res) => {
    try {
        const taskId = `TSK-${Date.now()}`;
        const task = await RobotTask.create({
            ...req.body,
            taskId,
            tenantId: req.headers['x-tenant-id'],
            status: 'Queued'
        });

        // Simple Scheduler: Find first Idle Robot and Assign
        const idleRobot = await Robot.findOne({
            tenantId: req.headers['x-tenant-id'],
            status: 'Idle',
            // type: req.body.type === 'Move' ? 'AMR' : 'Sorter' // simplified type matching
        });

        if (idleRobot) {
            task.robotId = idleRobot.id;
            task.status = 'Assigned';
            await task.save();

            idleRobot.status = 'Busy';
            idleRobot.currentTaskId = task.taskId;
            await idleRobot.save();

            // Send MQTT Command
            publishCommand(idleRobot.robotId, {
                type: 'TASK_ASSIGNED',
                taskId: task.taskId,
                location: task.location, // Assuming task has location
                priority: task.priority
            });
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getTasks = async (req, res) => {
    try {
        const tasks = await RobotTask.find({ tenantId: req.headers['x-tenant-id'] }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerRobot,
    getRobots,
    updateTelemetry,
    createTask,
    getTasks
};
