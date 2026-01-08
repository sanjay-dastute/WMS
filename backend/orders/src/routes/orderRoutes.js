const express = require('express');
const router = express.Router();
const { createOrder, getOrders, allocateOrder, createShipment } = require('../controllers/orderController');

router.post('/', createOrder);
router.get('/', getOrders);
router.post('/allocate', allocateOrder);
router.post('/ship', createShipment);

module.exports = router;
