/**
 * ============================================================
 * Database Configuration
 * ============================================================
 * 
 * Handles MongoDB connection using Mongoose ODM.
 * 
 * Features:
 * - Connection pooling for better performance
 * - Automatic reconnection on failure
 * - Graceful shutdown handling
 * - Connection event logging
 * 
 * @module config/database
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB database
 * 
 * This function establishes a connection to MongoDB using the
 * connection string from environment variables.
 * 
 * @async
 * @function connectDB
 * @throws {Error} If connection fails
 */
const connectDB = async () => {
  try {
    // Mongoose connection options
    const options = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    
    // Handle connection errors after initial connection
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });
    
    // Handle disconnection events
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });

    // Handle reconnection events
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });
    
    // Graceful shutdown handler
    const gracefulShutdown = async (signal) => {
      try {
        await mongoose.connection.close();
        console.log(`MongoDB connection closed through ${signal}`);
        process.exit(0);
      } catch (err) {
        console.error('Error during MongoDB shutdown:', err);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    // Log helpful troubleshooting info
    if (error.message.includes('ENOTFOUND')) {
      console.error('   Check your MongoDB URI - hostname not found');
    } else if (error.message.includes('authentication')) {
      console.error('   Check your database username and password');
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;
