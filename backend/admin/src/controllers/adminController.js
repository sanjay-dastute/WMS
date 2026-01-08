const { Tenant, Rule } = require('../models/Admin');

// --- TENANT SETTINGS ---
const getTenantSettings = async (req, res) => {
    try {
        const tenantId = req.headers['x-tenant-id'];
        let tenant = await Tenant.findOne({ tenantId });

        // Auto-create for demo if missing
        if (!tenant) {
            tenant = await Tenant.create({
                tenantId,
                name: 'Default Tenant',
                theme: { primaryColor: '#2563EB' }
            });
        }

        res.json(tenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateTenantSettings = async (req, res) => {
    const { name, theme, timezone } = req.body;
    try {
        const tenant = await Tenant.findOne({ tenantId: req.headers['x-tenant-id'] });
        if (!tenant) return res.status(404).json({ message: 'Tenant not found' });

        if (name) tenant.name = name;
        if (theme) tenant.theme = theme;
        if (timezone) tenant.timezone = timezone;

        await tenant.save();
        res.json(tenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- BUSINESS RULES ---
const getRules = async (req, res) => {
    try {
        const rules = await Rule.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(rules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createRule = async (req, res) => {
    try {
        const rule = await Rule.create({
            ...req.body,
            tenantId: req.headers['x-tenant-id']
        });
        res.status(201).json(rule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getTenantSettings,
    updateTenantSettings,
    getRules,
    createRule
};
