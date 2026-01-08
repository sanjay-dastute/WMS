const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const inventoryRoutes = require('./routes/inventoryRoutes');

dotenv.config();

// Connect to Database
connectDB();

const { connectQueue } = require('./utils/messageQueue');
const { Product } = require('./models/Inventory');

// Handler for Async Events
const handleEvent = async (key, data) => {
    if (key === 'order.created') {
        console.log(`[Inventory] Received Order ${data.orderId}. Reserving Stock...`);
        try {
            for (const item of data.items) {
                // Decrement OnHand (Simple Logic)
                await Product.updateOne(
                    { sku: item.sku, tenantId: data.tenantId },
                    { $inc: { onHand: -item.qty } }
                );
                console.log(`[Inventory] Reserved ${item.qty} of ${item.sku}`);
            }
        } catch (e) { console.error('[Inventory] Reservation Failed', e); }
    }
};

connectQueue('inventory_service', ['order.created'], handleEvent);


const app = express();
const PORT = process.env.PORT || 4002;

app.use(express.json());
app.use(cors());
app.use(helmet());

// Routes
app.use('/api/inventory', inventoryRoutes);

app.get('/health', (req, res) => res.json({ status: 'Inventory Service Running' }));

app.listen(PORT, () => {
    console.log(`[Inventory Service] running on port ${PORT}`);
});
