const express = require('express');
const router = express.Router();
const { getTenantSettings, updateTenantSettings, getRules, createRule } = require('../controllers/adminController');

router.get('/tenant', getTenantSettings);
router.put('/tenant', updateTenantSettings);

router.get('/rules', getRules);
router.post('/rules', createRule);

module.exports = router;
