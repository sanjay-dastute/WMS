const { MetricSnapshot, Report } = require('../models/Analytics');
const axios = require('axios');

// Service URLs (Internal Docker Network)
const SERVICES = {
    INVENTORY: 'http://inventory-service:4002/api/inventory',
    ORDERS: 'http://orders-service:4003/api/orders',
    INBOUND: 'http://inbound-service:4004/api/inbound',
    LABOR: 'http://labor-service:4007/api/labor'
};

// --- DASHBOARD AGGREGATION ---
const getDashboardOverview = async (req, res) => {
    try {
        const tenantId = req.headers['x-tenant-id'];
        const headers = { 'x-tenant-id': tenantId };

        // Parallel Data Fetching
        const [stockRes, orderRes, asnRes, laborRes] = await Promise.allSettled([
            axios.get(`${SERVICES.INVENTORY}/stock`, { headers }),
            axios.get(`${SERVICES.ORDERS}`, { headers }),
            axios.get(`${SERVICES.INBOUND}/asn`, { headers }),
            axios.get(`${SERVICES.LABOR}/performance/leaderboard`, { headers })
        ]);

        // Process Results
        const stockData = stockRes.status === 'fulfilled' ? stockRes.value.data : [];
        const orderData = orderRes.status === 'fulfilled' ? orderRes.value.data : [];
        const asnData = asnRes.status === 'fulfilled' ? asnRes.value.data : [];
        const laborData = laborRes.status === 'fulfilled' ? laborRes.value.data : [];

        // Calculate KPIs
        const totalStock = stockData.reduce((sum, item) => sum + item.onHand, 0);
        const stockValue = stockData.reduce((sum, item) => sum + (item.onHand * 10), 0); // Mock price $10

        const openOrders = orderData.filter(o => o.status !== 'Shipped' && o.status !== 'Delivered').length;
        const shippedToday = orderData.filter(o => o.status === 'Shipped').length;

        const pendingReceipts = asnData.filter(a => a.status !== 'Received').length;

        res.json({
            kpis: {
                totalStock,
                stockValue,
                openOrders,
                shippedToday,
                pendingReceipts,
                activeWorkers: laborData.length
            },
            recentOrders: orderData.slice(0, 5),
            topWorkers: laborData.slice(0, 3)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error Aggregating Dashboard Data' });
    }
};

// --- FORECASTING (MOCK ML) ---
const getForecast = async (req, res) => {
    // Simulate Demand Forecast for next 7 days
    const forecast = [];
    const today = new Date();

    for (let i = 1; i <= 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        forecast.push({
            date: d.toISOString().split('T')[0],
            predictedOrders: Math.floor(Math.random() * 50) + 100, // 100-150 range
            predictedLaborHours: Math.floor(Math.random() * 200) + 500
        });
    }

    res.json(forecast);
};

// --- REPORTS ---
const createReport = async (req, res) => {
    try {
        const report = await Report.create({ ...req.body, tenantId: req.headers['x-tenant-id'] });
        res.status(201).json(report);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getReports = async (req, res) => {
    try {
        const reports = await Report.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDashboardOverview,
    getForecast,
    createReport,
    getReports
};
