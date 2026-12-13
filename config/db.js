const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/secure_connect';
  try {
    await mongoose.connect(mongoUri);
    console.log('[db] Connected to MongoDB');
  } catch (error) {
    console.error('[db] Connection failed:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
