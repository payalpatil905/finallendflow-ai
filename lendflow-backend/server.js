const express   = require('express');
const cors      = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
connectDB();

const app = express();

const logger       = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

const authRoutes         = require('./routes/auth');
const loanRoutes         = require('./routes/loans');
const riskRoutes         = require('./routes/risk');
const dashboardRoutes    = require('./routes/dashboard');
const reportRoutes       = require('./routes/reports');
const notificationRoutes = require('./routes/notifications');
const auditRoutes        = require('./routes/audit');
const userRoutes         = require('./routes/users');
const financeRoutes      = require('./routes/finances');
const simulatorRoutes    = require('./routes/simulator');

// chatbot route
const chatbotRoutes      = require('./routes/chatbot');
app.use(cors());
app.use(express.json());
app.use(logger);

app.use('/api/auth',          authRoutes);
app.use('/api/loans',         loanRoutes);
app.use('/api/risk',          riskRoutes);
app.use('/api/dashboard',     dashboardRoutes);
app.use('/api/reports',       reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit',         auditRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/finances',      financeRoutes);
app.use('/api/simulator',     simulatorRoutes);

app.use('/api/chatbot',       chatbotRoutes);

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 LendFlow API running on port ${PORT}`);
});
