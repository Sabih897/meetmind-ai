const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { port } = require('./config/env');

const startServer = async () => {
  await connectDB();

  const server = app.listen(port, () => {
    logger.info(`MeetMind API running on port ${port}`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();
