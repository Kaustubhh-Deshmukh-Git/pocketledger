import mongoose from 'mongoose';
import config from './env.js';

export async function connectDB() {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    // Throw a concise error without echoing the connection URI or credentials.
    const message = err?.message || 'Unable to connect to MongoDB';
    throw new Error(`MongoDB connection failed: ${message}`);
  }
}
