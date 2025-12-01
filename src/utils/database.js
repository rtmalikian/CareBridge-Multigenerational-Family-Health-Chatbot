// src/utils/database.js
// Database connection utility for CareBridge - Multigenerational Family Health Chatbot

const mongoose = require('mongoose');
const config = require('../../config.json');

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    // For this prototype, we'll use the config settings
    // In a real application, you would use the actual MongoDB connection string
    const connectionString = process.env.MONGODB_URI || 
      `mongodb://${config.database.host}:${config.database.port}/${config.database.name}`;
    
    await mongoose.connect(connectionString, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB connected successfully');
    
    // Set up mongoose event listeners
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB connection error: ${err}`);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });
    
    // Graceful shutdown
    process.on('SIGINT', () => {
      mongoose.connection.close(() => {
        console.log('MongoDB connection closed through app termination');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Health check function for database
const checkDBHealth = async () => {
  try {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      status: state === 1 ? 'healthy' : 'unhealthy',
      state: states[state],
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

module.exports = { connectDB, checkDBHealth };