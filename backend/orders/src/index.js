const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const orderRoutes = require('./routes/orderRoutes');

dotenv.config();

// Connect to Database
connectDB();
const { connectQueue } = require('./utils/messageQueue');
connectQueue(); // Async but we don't block


const app = express();
const PORT = process.env.PORT || 4003; // 4003 for Orders

app.use(express.json());
app.use(cors());
app.use(helmet());

// Routes
app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => res.json({ status: 'Orders Service Running' }));

app.listen(PORT, () => {
    console.log(`[Orders Service] running on port ${PORT}`);
});
