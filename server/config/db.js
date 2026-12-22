import mongoose from 'mongoose';
import dns from 'dns';

// Ensure standard reliable DNS resolution for MongoDB Atlas SRV records (fixes Windows/ISP querySrv ECONNREFUSED)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  // fallback to system default
}

let isMongoConnected = false;

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.trim() === '' || mongoUri === 'your_mongodb_connection_string_here') {
    console.log('----------------------------------------------------');
    console.log('📦 [Database Mode] Local Embedded Storage Active.');
    console.log('👉 To connect free cloud MongoDB Atlas, add MONGODB_URI in server/.env');
    console.log('----------------------------------------------------');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri.trim(), {
      serverSelectionTimeoutMS: 5000
    });
    isMongoConnected = true;
    console.log('----------------------------------------------------');
    console.log(`✅ [MongoDB Atlas Connected]`);
    console.log(`🌐 Host:     ${conn.connection.host}`);
    console.log(`📁 Database: ${conn.connection.name}`);
    console.log('----------------------------------------------------');
    return true;
  } catch (error) {
    console.warn(`⚠️ [MongoDB Connection Error] Falling back to local storage: ${error.message}`);
    isMongoConnected = false;
    return false;
  }
}

export function getIsMongoConnected() {
  return isMongoConnected;
}
