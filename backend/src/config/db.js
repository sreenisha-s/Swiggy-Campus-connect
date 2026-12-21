import mongoose from 'mongoose';
import { env } from './env.js';
import { setMemoryMode } from './memoryStore.js';

export const connectDB = async () => {
  const hasExplicitMongo = Boolean(process.env.MONGO_URI && process.env.MONGO_URI.trim());
  if (process.env.USE_NO_DB === 'true' || (env.nodeEnv === 'production' && !hasExplicitMongo)) {
    setMemoryMode(true);
    console.log('Running in zero-database in-memory mode (no external MongoDB required).');
    return { mode: 'in-memory-store' };
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    setMemoryMode(false);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { mode: 'mongodb', uri: env.mongoUri };
  } catch (err) {
    if (env.allowInMemoryDb) {
      setMemoryMode(true);
      console.warn(
        `MongoDB unavailable (${err.message}). Switched to built-in in-memory store.`
      );
      return { mode: 'in-memory-store' };
    }
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
