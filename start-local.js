
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// --- CONFIGURATION ---
const MONGO_LOCAL = 'mongodb://localhost:27017/wms';
const RABBITMQ_LOCAL = 'amqp://localhost';
const MQTT_LOCAL = 'mqtt://localhost:1883';
const JWT_SECRET = 'dev_secret_123';
const INTERNAL_API_KEY = 'super_secure_internal_key_2026';

const SERVICES = [
    { name: 'auth', port: 4001, path: 'backend/auth' },
    { name: 'inventory', port: 4002, path: 'backend/inventory' },
    { name: 'orders', port: 4003, path: 'backend/orders' },
    { name: 'inbound', port: 4004, path: 'backend/inbound' },
    { name: 'picking', port: 4005, path: 'backend/picking' },
    { name: 'returns', port: 4006, path: 'backend/returns' },
    { name: 'labor', port: 4007, path: 'backend/labor' },
    { name: 'automation', port: 4008, path: 'backend/automation' },
    { name: 'analytics', port: 4009, path: 'backend/analytics' },
    { name: 'integration', port: 4010, path: 'backend/integration' },
    { name: 'admin', port: 4011, path: 'backend/admin' },
    { name: 'audit', port: 4012, path: 'backend/audit' },
    { name: 'gateway', port: 8000, path: 'backend/gateway', isGateway: true }
];

// Colors for console output
const COLORS = [
    '\x1b[36m', // Cyan
    '\x1b[32m', // Green
    '\x1b[33m', // Yellow
    '\x1b[34m', // Blue
    '\x1b[35m', // Magenta
    '\x1b[31m', // Red
];
const RESET = '\x1b[0m';

console.log(`${COLORS[2]}🚀 Starting WMS Local Metal Deployment...${RESET}`);

// Check for Node Modules
const missingModules = [];
SERVICES.forEach(svc => {
    if (!fs.existsSync(path.join(__dirname, svc.path, 'node_modules'))) {
        missingModules.push(svc.name);
    }
});

if (missingModules.length > 0) {
    console.log(`${COLORS[5]}⚠️  Warning: node_modules missing for: ${missingModules.join(', ')}.`);
    console.log(`Please run 'npm install' in these directories first, or use a root install script.${RESET}`);
    // We optionally could auto-install, but that takes time. Let's just proceed and let it fail/warn.
}

// Prepare Gateway Env Vars
const gatewayEnv = {};
SERVICES.filter(s => !s.isGateway).forEach(s => {
    gatewayEnv[`${s.name.toUpperCase()}_SERVICE_URL`] = `http://localhost:${s.port}`;
});

// Spawn Processes
SERVICES.forEach((svc, index) => {
    const color = COLORS[index % COLORS.length];

    const env = {
        ...process.env,
        PORT: svc.port,
        MONGO_URL: MONGO_LOCAL,
        RABBITMQ_URL: RABBITMQ_LOCAL,
        MQTT_URL: MQTT_LOCAL,
        JWT_SECRET: JWT_SECRET,
        INTERNAL_API_KEY: INTERNAL_API_KEY
    };

    if (svc.isGateway) {
        Object.assign(env, gatewayEnv);
    }

    const proc = spawn('npm', ['start'], {
        cwd: path.join(__dirname, svc.path),
        env: env,
        shell: true,
        stdio: 'pipe'
    });

    proc.stdout.on('data', (data) => {
        const lines = data.toString().split('\n');
        lines.forEach(line => {
            if (line.trim()) console.log(`${color}[${svc.name.padEnd(10)}]${RESET} ${line.trim()}`);
        });
    });

    proc.stderr.on('data', (data) => {
        console.error(`${color}[${svc.name.padEnd(10)} ERROR]${RESET} ${data.toString().trim()}`);
    });

    proc.on('close', (code) => {
        console.log(`${color}[${svc.name}] exited with code ${code}${RESET}`);
    });

    console.log(`${COLORS[1]}✔ Started ${svc.name} on port ${svc.port}${RESET}`);
});
