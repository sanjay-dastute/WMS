const express = require('express');
const router = express.Router();
const { logEvent, getLogs, getComplianceReport } = require('../controllers/auditController');

router.post('/logs', logEvent);
router.get('/logs', getLogs);
router.get('/compliance', getComplianceReport);

module.exports = router;
