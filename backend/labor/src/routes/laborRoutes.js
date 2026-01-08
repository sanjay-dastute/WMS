const express = require('express');
const router = express.Router();
const {
    createWorker, getWorkers,
    createShift, getShifts, assignToShift,
    logPerformance, getLeaderboard
} = require('../controllers/laborController');

router.post('/workers', createWorker);
router.get('/workers', getWorkers);

router.post('/shifts', createShift);
router.get('/shifts', getShifts);
router.post('/shifts/assign', assignToShift);

router.post('/performance', logPerformance);
router.get('/performance/leaderboard', getLeaderboard);

module.exports = router;
