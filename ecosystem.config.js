
module.exports = {
    apps: [
        // --- GATEWAY ---
        {
            name: "wms-gateway",
            script: "./backend/gateway/index.js",
            instances: 1,
            autorestart: true,
            watch: false,
            env: {
                PORT: 8000,
                NODE_ENV: "production",
                // Connect to Localhost Services
                AUTH_SERVICE_URL: "http://localhost:4001",
                INVENTORY_SERVICE_URL: "http://localhost:4002",
                ORDERS_SERVICE_URL: "http://localhost:4003",
                INBOUND_SERVICE_URL: "http://localhost:4004",
                PICKING_SERVICE_URL: "http://localhost:4005",
                RETURNS_SERVICE_URL: "http://localhost:4006",
                LABOR_SERVICE_URL: "http://localhost:4007",
                AUTOMATION_SERVICE_URL: "http://localhost:4008",
                ANALYTICS_SERVICE_URL: "http://localhost:4009",
                INTEGRATION_SERVICE_URL: "http://localhost:4010",
                ADMIN_SERVICE_URL: "http://localhost:4011",
                AUDIT_SERVICE_URL: "http://localhost:4012",
                INTERNAL_API_KEY: "super_secure_internal_key_2026"
            }
        },

        // --- MICROSERVICES ---
        {
            name: "wms-auth",
            script: "./backend/auth/src/index.js",
            env: { PORT: 4001, MONGO_URL: "mongodb://localhost:27017/wms", JWT_SECRET: "prod_secret_123", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-inventory",
            script: "./backend/inventory/src/index.js",
            env: { PORT: 4002, MONGO_URL: "mongodb://localhost:27017/wms", RABBITMQ_URL: "amqp://localhost", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-orders",
            script: "./backend/orders/src/index.js",
            env: { PORT: 4003, MONGO_URL: "mongodb://localhost:27017/wms", RABBITMQ_URL: "amqp://localhost", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-inbound",
            script: "./backend/inbound/src/index.js",
            env: { PORT: 4004, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-picking",
            script: "./backend/picking/src/index.js",
            env: { PORT: 4005, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-returns",
            script: "./backend/returns/src/index.js",
            env: { PORT: 4006, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-labor",
            script: "./backend/labor/src/index.js",
            env: { PORT: 4007, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-automation",
            script: "./backend/automation/src/index.js",
            env: { PORT: 4008, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026", MQTT_URL: "mqtt://localhost:1883" }
        },
        {
            name: "wms-analytics",
            script: "./backend/analytics/src/index.js",
            env: { PORT: 4009, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-integration",
            script: "./backend/integration/src/index.js",
            env: { PORT: 4010, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-admin",
            script: "./backend/admin/src/index.js",
            env: { PORT: 4011, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },
        {
            name: "wms-audit",
            script: "./backend/audit/src/index.js",
            env: { PORT: 4012, MONGO_URL: "mongodb://localhost:27017/wms", INTERNAL_API_KEY: "super_secure_internal_key_2026" }
        },

        // --- FRONTEND (Static Serve) ---
        // Requires: npm run build (in frontend dir)
        // Requires: npm install -g serve
        {
            name: "wms-frontend",
            script: "serve",
            args: "-s frontend/dist -l 5173",
            env: {
                PM2_SERVE_PATH: './frontend/dist',
                PM2_SERVE_PORT: 5173,
                PM2_SERVE_SPA: 'true',
                PM2_SERVE_HOMEPAGE: '/index.html'
            }
        }
    ]
};
