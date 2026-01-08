const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const automationRoutes = require('./routes/automationRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4008; // 4008 for Automation

app.use(express.json());
app.use(cors());
app.use(helmet());

// Routes
app.use('/api/automation', automationRoutes);

app.get('/health', (req, res) => res.json({ status: 'Automation Service Running' }));

app.listen(PORT, () => {
    console.log(`[Automation Service] running on port ${PORT}`);
});
