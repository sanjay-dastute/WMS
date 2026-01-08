const express = require('express');
const router = express.Router();
const { createOrder, getOrders, allocateOrder, createShipment } = require('../controllers/orderController');

const { z } = require('zod');
const validate = require('../middleware/validate');

// --- Schemas ---
const createOrderSchema = z.object({
    body: z.object({
        customer: z.object({
            name: z.string(),
            email: z.string().email(),
            address: z.string(),
            city: z.string().optional(),
            country: z.string().optional()
        }),
        items: z.array(z.object({
            productId: z.string(),
            sku: z.string(),
            quantity: z.number().min(1),
            price: z.number().nonnegative()
        })).min(1, "Order must have at least one item")
    })
});

router.post('/', validate(createOrderSchema), createOrder);
router.get('/', getOrders);
router.post('/allocate', allocateOrder);
router.post('/ship', createShipment);

module.exports = router;
