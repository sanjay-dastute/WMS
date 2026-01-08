const express = require('express');
const router = express.Router();
const { registerRobot, getRobots, updateTelemetry, createTask, getTasks } = require('../controllers/automationController');

router.post('/robots', registerRobot);
router.get('/robots', getRobots);
router.post('/robots/telemetry', updateTelemetry);

router.post('/tasks', createTask);
router.get('/tasks', getTasks);

module.exports = router;
