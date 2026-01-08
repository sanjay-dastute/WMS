const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4011; // 4011 for Admin

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ status: 'Admin Service Running' }));

app.listen(PORT, () => {
    console.log(`[Admin Service] running on port ${PORT}`);
});
