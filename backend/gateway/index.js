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
// Shared Proxy Options to inject Secret
const proxyOptions = (target) => ({
    target,
    changeOrigin: true,
    onProxyReq: (proxyReq) => {
        if (process.env.INTERNAL_API_KEY) {
            proxyReq.setHeader('x-internal-secret', process.env.INTERNAL_API_KEY);
        }
    }
});

// Defaults to Docker DNS names. processing.env vars can override for Local Metal (localhost).
app.use('/api/auth', createProxyMiddleware(proxyOptions(process.env.AUTH_SERVICE_URL || 'http://auth-service:4001')));
app.use('/api/inventory', createProxyMiddleware(proxyOptions(process.env.INVENTORY_SERVICE_URL || 'http://inventory-service:4002')));
app.use('/api/inbound', createProxyMiddleware(proxyOptions(process.env.INBOUND_SERVICE_URL || 'http://inbound-service:4004')));
app.use('/api/orders', createProxyMiddleware(proxyOptions(process.env.ORDERS_SERVICE_URL || 'http://orders-service:4003')));
app.use('/api/picking', createProxyMiddleware(proxyOptions(process.env.PICKING_SERVICE_URL || 'http://picking-service:4005')));
app.use('/api/returns', createProxyMiddleware(proxyOptions(process.env.RETURNS_SERVICE_URL || 'http://returns-service:4006')));
app.use('/api/labor', createProxyMiddleware(proxyOptions(process.env.LABOR_SERVICE_URL || 'http://labor-service:4007')));
app.use('/api/automation', createProxyMiddleware(proxyOptions(process.env.AUTOMATION_SERVICE_URL || 'http://automation-service:4008')));
app.use('/api/analytics', createProxyMiddleware(proxyOptions(process.env.ANALYTICS_SERVICE_URL || 'http://analytics-service:4009')));
app.use('/api/integration', createProxyMiddleware(proxyOptions(process.env.INTEGRATION_SERVICE_URL || 'http://integration-service:4010')));
app.use('/api/admin', createProxyMiddleware(proxyOptions(process.env.ADMIN_SERVICE_URL || 'http://admin-service:4011')));
app.use('/api/audit', createProxyMiddleware(proxyOptions(process.env.AUDIT_SERVICE_URL || 'http://audit-service:4012')));

app.listen(PORT, () => {
    console.log(`[Gateway] running on port ${PORT}`);
});
