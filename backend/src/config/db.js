import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { mode: 'mongodb', uri: env.mongoUri };
  } catch (err) {
    if (env.allowInMemoryDb && env.nodeEnv !== 'production') {
      console.warn(
        `Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB for demo/development...`
      );
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      console.log('In-memory MongoDB connected (demo/development fallback)');
      return { mode: 'in-memory', uri: memUri };
    }
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
