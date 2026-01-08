const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const analyticsRoutes = require('./routes/analyticsRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4009; // 4009 for Analytics

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/analytics', analyticsRoutes);

app.get('/health', (req, res) => res.json({ status: 'Analytics Service Running' }));

app.listen(PORT, () => {
    console.log(`[Analytics Service] running on port ${PORT}`);
});
