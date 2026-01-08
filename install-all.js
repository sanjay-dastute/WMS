
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const DIRS = [
    'backend/auth',
    'backend/inventory',
    'backend/orders',
    'backend/inbound',
    'backend/picking',
    'backend/returns',
    'backend/labor',
    'backend/automation',
    'backend/analytics',
    'backend/integration',
    'backend/admin',
    'backend/audit',
    'backend/gateway',
    'frontend', // Also install frontend deps
    'mobile'
];

console.log('📦 Installing Dependencies for All Modules...');

async function install(dir) {
    return new Promise((resolve) => {
        const fullPath = path.join(__dirname, dir);
        if (!fs.existsSync(fullPath)) {
            console.log(`Skipping ${dir} (Not found)`);
            resolve();
            return;
        }

        console.log(`Installing in ${dir}...`);
        const proc = spawn('npm', ['install'], {
            cwd: fullPath,
            shell: true,
            stdio: 'inherit' // Pipe output directly so user sees progress
        });

        proc.on('close', (code) => {
            if (code === 0) console.log(`✅ ${dir} Installed`);
            else console.log(`❌ ${dir} Failed`);
            resolve();
        });
    });
}

async function run() {
    for (const dir of DIRS) {
        await install(dir);
    }
    console.log('🎉 All dependencies installed!');
}

run();
