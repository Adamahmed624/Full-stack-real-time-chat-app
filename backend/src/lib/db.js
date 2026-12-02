import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not configured");
  }

  const conn = await mongoose.connect(process.env.MONGODB_URL);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};
