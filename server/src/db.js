import mongoose from 'mongoose';
import { config } from './config.js';

export async function connectDatabase() {
  if (!config.mongoUri) {
    console.warn('MONGODB_URI is not set. Diagnosis history will use temporary memory storage.');
    return false;
  }

  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable (${error.message}). Using temporary memory storage.`);
    return false;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
