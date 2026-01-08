const express = require('express');
const router = express.Router();
const { createWarehouse, getWarehouses, createProduct, getProducts } = require('../controllers/masterController');
const { getStock } = require('../controllers/stockController');

const { z } = require('zod');
const validate = require('../middleware/validate');

// --- Schemas ---
const warehouseSchema = z.object({
    body: z.object({
        name: z.string().min(2),
        location: z.string(),
        capacity: z.number().int().positive()
    })
});

const productSchema = z.object({
    body: z.object({
        name: z.string(),
        sku: z.string(),
        price: z.number().nonnegative(),
        costPrice: z.number().nonnegative().optional()
    })
});

// Master Data
router.post('/master/warehouse', validate(warehouseSchema), createWarehouse);
router.get('/master/warehouse', getWarehouses);
router.post('/master/product', validate(productSchema), createProduct);
router.get('/master/product', getProducts);

// Stock
router.get('/stock', getStock);

module.exports = router;
