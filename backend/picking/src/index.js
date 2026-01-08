const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const pickingRoutes = require('./routes/pickingRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4005; // 4005 for Picking

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/picking', pickingRoutes);

app.get('/health', (req, res) => res.json({ status: 'Picking Service Running' }));

app.listen(PORT, () => {
    console.log(`[Picking Service] running on port ${PORT}`);
});
