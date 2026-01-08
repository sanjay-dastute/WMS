const { Warehouse, Location, Product } = require('../models/MasterData');

// --- WAREHOUSE ---
const createWarehouse = async (req, res) => {
    try {
        const warehouse = await Warehouse.create({ ...req.body, tenantId: req.headers['x-tenant-id'] });
        res.status(201).json(warehouse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getWarehouses = async (req, res) => {
    try {
        const warehouses = await Warehouse.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(warehouses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- PRODUCT (SKU) ---
const createProduct = async (req, res) => {
    try {
        const product = await Product.create({ ...req.body, tenantId: req.headers['x-tenant-id'] });
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getProducts = async (req, res) => {
    try {
        const products = await Product.find({ tenantId: req.headers['x-tenant-id'] });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createWarehouse,
    getWarehouses,
    createProduct,
    getProducts
};
