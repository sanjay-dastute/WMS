const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const returnsRoutes = require('./routes/returnsRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 4006; // 4006 for Returns

app.use(express.json());
app.use(cors());
app.use(helmet());

// Internal Auth Middleware
app.use(require('./middleware/internalAuth'));

// Routes
app.use('/api/returns', returnsRoutes);

app.get('/health', (req, res) => res.json({ status: 'Returns Service Running' }));

app.listen(PORT, () => {
    console.log(`[Returns Service] running on port ${PORT}`);
});
