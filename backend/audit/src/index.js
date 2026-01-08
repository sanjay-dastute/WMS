const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const auditRoutes = require('./routes/auditRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4012; // 4012 for Audit

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/audit', auditRoutes);

app.get('/health', (req, res) => res.json({ status: 'Audit Service Running' }));

app.listen(PORT, () => {
    console.log(`[Audit Service] running on port ${PORT}`);
});
