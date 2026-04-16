const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Import AI service
const aiService = require('./services/aiService');

// Import routes
const sensorRoutes = require('./routes/sensorRoutes');
const predictionRoutes = require('./routes/predictionRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Initialize Express app
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5174",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: ['http://localhost:5174', 'http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // increased for development
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/food-contamination', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
  
  // Join room for real-time sensor updates
  socket.on('join-sensor-room', () => {
    socket.join('sensor-updates');
  });
});

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/sensors', sensorRoutes);
app.use('/api/analyze', predictionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const PORT = parseInt(process.env.PORT || 5000, 10);

// Helper to start listening with EADDRINUSE handling
function listenOnPort(port, aiMode) {
  server.listen(port, () => {
    console.log(`🚀 Server running on port ${port}${aiMode === 'fallback' ? ' (AI fallback mode)' : ''}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📡 Socket.IO enabled for real-time updates`);
    if (aiMode === 'fallback') {
      console.log(`⚠️ AI Service using rule-based fallback`);
    } else {
      console.log(`🧠 LSTM Model ready for food contamination detection`);
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Port ${port} is already in use, trying port ${port + 1}...`);
      server.close();
      listenOnPort(port + 1, aiMode);
    } else {
      console.error('❌ Server error:', err);
      process.exit(1);
    }
  });
}

// Initialize AI Service before starting server
async function startServer() {
  try {
    console.log('🤖 Initializing AI Service...');
    await aiService.initialize();
    console.log('✅ AI Service initialized successfully');
    listenOnPort(PORT, 'full');
  } catch (error) {
    console.error('❌ Failed to initialize AI Service:', error);
    // Start server anyway with fallback AI
    listenOnPort(PORT, 'fallback');
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close(() => {
      console.log('🔌 MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app; 
// Trigger nodemon restart