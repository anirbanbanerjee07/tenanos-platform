
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const env = require('./src/config/env');
const { pool } = require('./src/config/db');
const errorHandler = require('./src/middlewares/errorHandler');
const logger = require('./src/utils/logger');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'development' ? 50 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests, please try again later',
    code: 'RATE_LIMIT',
  },
});


app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: env.NODE_ENV,
      },
      message: 'API is running',
    });
  } catch (error) {
    logger.err('Database connection failed', error);

    res.status(503).json({
      success: false,
      error: 'Database connection failed',
      code: 'DB_ERROR',
    });
  }
});

app.use('/api/auth', authLimiter, require('./src/routes/auth.routes'));
app.use(
  '/api/orgs/:orgId/dashboard',
  require('./src/routes/dashboard.routes')
);
app.use('/api/orgs', require('./src/routes/org.routes'));
app.use(
  '/api/orgs/:orgId/projects/:projectId/tasks',
  require('./src/routes/task.routes')
);
app.use('/api/orgs/:orgId/projects', require('./src/routes/project.routes'));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TenantOS API is running',
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`,
    code: 'NOT_FOUND',
  });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await pool.query('SELECT 1');

    app.listen(env.PORT, () => {
      logger.info(`TenantOS API running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  } catch (error) {
    logger.err('Unable to connect to MySQL database', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
