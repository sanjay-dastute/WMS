const express = require('express');
const router = express.Router();
const { getDashboardOverview, getForecast, createReport, getReports } = require('../controllers/analyticsController');

router.get('/overview', getDashboardOverview);
router.get('/forecast', getForecast);
router.post('/reports', createReport);
router.get('/reports', getReports);

module.exports = router;
