const express = require('express');
const router = express.Router();
const { createWarehouse, getWarehouses, createProduct, getProducts } = require('../controllers/masterController');
const { getStock } = require('../controllers/stockController');

// Master Data
router.post('/master/warehouse', createWarehouse);
router.get('/master/warehouse', getWarehouses);
router.post('/master/product', createProduct);
router.get('/master/product', getProducts);

// Stock
router.get('/stock', getStock);

module.exports = router;
