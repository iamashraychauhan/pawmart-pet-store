import mongoose from 'mongoose';

let cached = null;
export function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) return Promise.reject(new Error('MONGO_URI is not set.'));
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (!cached) {
    cached = mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
      .then((m) => { console.log(`MongoDB connected: ${m.connection.host}`); return m.connection; })
      .catch((e) => { cached = null; throw e; });
  }
  return cached;
}