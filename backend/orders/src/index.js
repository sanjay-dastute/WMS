const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => res.json({ status: 'Orders Service Running' }));

app.listen(PORT, () => {
    console.log(`[Orders Service] running on port ${PORT}`);
});
