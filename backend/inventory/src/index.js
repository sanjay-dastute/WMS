const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const inventoryRoutes = require('./routes/inventoryRoutes');

const { publishToQueue } = require('./utils/messageQueue');

dotenv.config();

// Connect to Database
connectDB();

const { connectQueue } = require('./utils/messageQueue');
const { Product } = require('./models/Inventory');

// Handler for Async Events
const handleEvent = async (key, data) => {
    if (key === 'order.created') {
        console.log(`[Inventory] Received Order ${data.orderId}. Checking Stock...`);
        try {
            let allAvailable = true;
            for (const item of data.items) {
                const product = await Product.findOne({ sku: item.sku, tenantId: data.tenantId });
                // Note: item.quantity vs item.qty consistency check needed. Order service sends 'quantity'.
                const qtyNeeded = item.quantity || item.qty || 1;

                if (!product || product.onHand < qtyNeeded) {
                    allAvailable = false;
                    console.log(`[Inventory] Insufficient Stock for ${item.sku}`);
                    break;
                }
            }

            if (allAvailable) {
                // Atomic Reservation (Multi-Update)
                for (const item of data.items) {
                    const qtyNeeded = item.quantity || item.qty || 1;
                    await Product.updateOne(
                        { sku: item.sku, tenantId: data.tenantId },
                        { $inc: { onHand: -qtyNeeded } } // Simple onHand decrement
                    );
                }
                console.log(`[Inventory] Reservation Successful for Order ${data.orderId}`);
                await publishToQueue('orders_service', 'inventory.reserved', { orderId: data.orderId, tenantId: data.tenantId });
            } else {
                console.log(`[Inventory] Reservation Failed for Order ${data.orderId}`);
                await publishToQueue('orders_service', 'inventory.allocation_failed', { orderId: data.orderId, reason: 'Insufficient Stock' });
            }

        } catch (e) {
            console.error('[Inventory] Reservation Error', e);
            await publishToQueue('orders_service', 'inventory.allocation_failed', { orderId: data.orderId, reason: 'Internal Error' });
        }
    }
};

connectQueue('inventory_service', ['order.created'], handleEvent);


const app = express();
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/inventory', inventoryRoutes);

app.get('/health', (req, res) => res.json({ status: 'Inventory Service Running' }));

app.listen(PORT, () => {
    console.log(`[Inventory Service] running on port ${PORT}`);
});
