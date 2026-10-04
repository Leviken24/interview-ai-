require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview_ai';

mongoose.connect(MONGODB_URI)
  .then(() => {
    logger.info('MONGODB_CONNECTED', { uri: MONGODB_URI.replace(/:([^:@]{4})[^:@]*@/, ':****@') });
    app.listen(PORT, () => {
      logger.info('SERVER_STARTED', { port: PORT, env: process.env.NODE_ENV || 'development' });
      console.log(`🚀 InterviewAI Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    logger.error('MONGODB_CONNECTION_FAILED', err);
    process.exit(1);
  });

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed due to app termination');
  process.exit(0);
});
