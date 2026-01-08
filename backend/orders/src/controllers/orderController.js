const { Order, Shipment } = require('../models/Order');
const axios = require('axios');

// Internal Service URLs
const INVENTORY_SERVICE_URL = 'http://inventory-service:4002/api/inventory';

const { publishToQueue } = require('../utils/messageQueue');

// --- ORDER MANAGEMENT ---
const createOrder = async (req, res) => {
    try {
        // Auto-generate order number if not provided
        const orderNumber = req.body.orderNumber || `ORD-${Date.now()}`;

        const order = await Order.create({
            ...req.body,
            orderNumber,
            status: 'PENDING_RESERVATION', // Start Saga
            tenantId: req.headers['x-tenant-id']
        });

        // Start Saga: Publish Event
        await publishToQueue('inventory_service', 'order.created', {
            orderId: order._id,
            items: order.items,
            tenantId: order.tenantId
        });

        res.status(201).json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({ tenantId: req.headers['x-tenant-id'] }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- ALLOCATION LOGIC ---
const allocateOrder = async (req, res) => {
    const { orderId } = req.body;

    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (order.status !== 'Created' && order.status !== 'Backordered') {
            return res.status(400).json({ message: `Cannot allocate order in status ${order.status}` });
        }

        // Logic: Iterate items, check inventory service for availability
        // For POC: We assume stock IS available and just mark it.
        // In real app: axios.get(`${INVENTORY_SERVICE_URL}/stock?sku=${item.sku}`)

        let allAllocated = true;
        for (const item of order.items) {
            // Simplified: Mark as Allocated
            item.status = 'Allocated';
            item.allocatedQty = item.quantity;
            // TODO: Call Inventory Service -> POST /stock/reserve { sku, qty, orderId }
        }

        order.status = 'Allocated';
        // Auto-assign warehouse logic (Nearest) -> Hardcode for now
        order.assignedWarehouseId = 'WH-MAIN-01';

        await order.save();

        res.json({ message: 'Order Allocated Successfully', order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- SHIPMENT EXECUTION ---
const createShipment = async (req, res) => {
    const { orderId, carrier } = req.body;

    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Mock Carrier API Login
        const trackingNumber = `TRK-${Math.floor(Math.random() * 1000000)}`;

        const shipment = await Shipment.create({
            tenantId: req.headers['x-tenant-id'],
            orderId: order._id,
            carrier: carrier || 'FedEx',
            trackingNumber,
            status: 'LabelCreated',
            shippedDate: new Date()
        });

        order.status = 'Shipped';
        await order.save();

        res.json({ message: 'Shipment Created', shipment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    getOrders,
    allocateOrder,
    createShipment
};
