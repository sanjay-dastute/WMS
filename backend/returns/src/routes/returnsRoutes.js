const express = require('express');
const router = express.Router();
const { createRMA, getRMAs, processDisposition } = require('../controllers/returnsController');

router.post('/rma', createRMA);
router.get('/rma', getRMAs);
router.post('/disposition', processDisposition);

module.exports = router;
