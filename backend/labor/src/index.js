const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const laborRoutes = require('./routes/laborRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4007; // 4007 for Labor

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/labor', laborRoutes);

app.get('/health', (req, res) => res.json({ status: 'Labor Service Running' }));

app.listen(PORT, () => {
    console.log(`[Labor Service] running on port ${PORT}`);
});
