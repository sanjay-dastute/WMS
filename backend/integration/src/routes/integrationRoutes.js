const express = require('express');
const router = express.Router();
const { createIntegration, getIntegrations, triggerSync, getLogs } = require('../controllers/integrationController');

router.post('/config', createIntegration);
router.get('/config', getIntegrations);
router.post('/sync', triggerSync);
router.get('/logs', getLogs);

module.exports = router;
