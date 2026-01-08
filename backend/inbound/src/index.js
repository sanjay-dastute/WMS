const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const inboundRoutes = require('./routes/inboundRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4004; // 4004 for Inbound

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/inbound', inboundRoutes);

app.get('/health', (req, res) => res.json({ status: 'Inbound Service Running' }));

app.listen(PORT, () => {
    console.log(`[Inbound Service] running on port ${PORT}`);
});
