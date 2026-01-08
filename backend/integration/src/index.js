const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const integrationRoutes = require('./routes/integrationRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4010; // 4010 for Integration

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/integration', integrationRoutes);

app.get('/health', (req, res) => res.json({ status: 'Integration Service Running' }));

app.listen(PORT, () => {
    console.log(`[Integration Service] running on port ${PORT}`);
});
