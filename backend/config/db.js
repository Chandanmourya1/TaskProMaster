const mongoose = require('mongoose');
const dns = require('dns');

// Fix for Windows DNS resolution failure on mongodb+srv SRV lookup
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {
  // Ignore if custom DNS cannot be set
}

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/todoapp', {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });
    isConnected = true;
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[MongoDB Notice]: Could not connect to MongoDB (${error.message}).`);
    console.warn(`[MongoDB Fallback]: API running with in-memory state fallback. Tasks will be stored in server memory.`);
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };

