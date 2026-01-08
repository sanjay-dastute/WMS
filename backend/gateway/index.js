const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Security & Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'API Gateway is Running', timestamp: new Date() });
});

// SERVICE PROXIES
// Defaults to Docker DNS names. processing.env vars can override for Local Metal (localhost).
app.use('/api/auth', createProxyMiddleware({ target: process.env.AUTH_SERVICE_URL || 'http://auth-service:4001', changeOrigin: true }));
app.use('/api/inventory', createProxyMiddleware({ target: process.env.INVENTORY_SERVICE_URL || 'http://inventory-service:4002', changeOrigin: true }));
app.use('/api/inbound', createProxyMiddleware({ target: process.env.INBOUND_SERVICE_URL || 'http://inbound-service:4004', changeOrigin: true }));
app.use('/api/orders', createProxyMiddleware({ target: process.env.ORDERS_SERVICE_URL || 'http://orders-service:4003', changeOrigin: true }));
app.use('/api/picking', createProxyMiddleware({ target: process.env.PICKING_SERVICE_URL || 'http://picking-service:4005', changeOrigin: true }));
app.use('/api/returns', createProxyMiddleware({ target: process.env.RETURNS_SERVICE_URL || 'http://returns-service:4006', changeOrigin: true }));
app.use('/api/labor', createProxyMiddleware({ target: process.env.LABOR_SERVICE_URL || 'http://labor-service:4007', changeOrigin: true }));
app.use('/api/automation', createProxyMiddleware({ target: process.env.AUTOMATION_SERVICE_URL || 'http://automation-service:4008', changeOrigin: true }));
app.use('/api/analytics', createProxyMiddleware({ target: process.env.ANALYTICS_SERVICE_URL || 'http://analytics-service:4009', changeOrigin: true }));
app.use('/api/integration', createProxyMiddleware({ target: process.env.INTEGRATION_SERVICE_URL || 'http://integration-service:4010', changeOrigin: true }));
app.use('/api/admin', createProxyMiddleware({ target: process.env.ADMIN_SERVICE_URL || 'http://admin-service:4011', changeOrigin: true }));
app.use('/api/audit', createProxyMiddleware({ target: process.env.AUDIT_SERVICE_URL || 'http://audit-service:4012', changeOrigin: true }));

app.listen(PORT, () => {
    console.log(`[Gateway] running on port ${PORT}`);
});
