const express = require('express');
const router = express.Router();
const { createASN, getASNs, receiveItem, completePutaway, getPutawayTasks } = require('../controllers/inboundController');

router.post('/asn', createASN);
router.get('/asn', getASNs);
router.post('/receive', receiveItem);
router.post('/putaway/complete', completePutaway);
router.get('/putaway', getPutawayTasks);

module.exports = router;
