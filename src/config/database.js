import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
  try {
    if (isConnected) {
      console.log('✅ MongoDB already connected');
      return;
    }

    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gb-museum';

    // Fix common mongodb+srv issues
    if (mongoURI.includes('mongodb+srv')) {
      // Remove port number from mongodb+srv URIs (SRV protocol doesn't support port numbers)
      mongoURI = mongoURI.replace(/(mongodb\+srv:\/\/[^/]+):(\d+)/, '$1');
    }

    const conn = await mongoose.connect(mongoURI);

    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
      isConnected = false;
    });
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('⚠️  Server will continue without database connection. Please start MongoDB.');
    isConnected = false;
  }
};

export default connectDB;
export { isConnected };

