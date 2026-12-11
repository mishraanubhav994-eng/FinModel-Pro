const app = require('./src/app');
const config = require('./src/config/config');
const connectDB = require('./src/config/db');
const logger = require('./src/utils/logger');

// Connect to MongoDB
connectDB().catch(err => {
  logger.error('Failed to initialize MongoDB connection on startup', err);
});

const server = app.listen(config.port, () => {
  logger.info(`FinModel Pro Backend API running on port ${config.port} [${config.nodeEnv}]`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });
});

module.exports = server;
