const express = require('express');
const router = express.Router();
const { createWave, releaseWave, getTasks, confirmPick, getWaves } = require('../controllers/pickingController');

router.post('/waves', createWave);
router.get('/waves', getWaves);
router.post('/waves/release', releaseWave);
router.get('/tasks', getTasks);
router.post('/tasks/confirm', confirmPick);

module.exports = router;
