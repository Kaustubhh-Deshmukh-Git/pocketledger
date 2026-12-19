import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { beforeAll, beforeEach, afterAll } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const testUri = process.env.MONGODB_URI_TEST;
const mainUri = process.env.MONGODB_URI;

if (!testUri) {
  throw new Error('MONGODB_URI_TEST must be set before running tests');
}
if (mainUri && testUri === mainUri) {
  throw new Error('MONGODB_URI_TEST must be different from MONGODB_URI');
}

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 8000 });
  }
});

beforeEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
