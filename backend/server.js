/**
 * 🚀 server.js - Main Express Application Entry Point
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Global Middleware
app.use(cors()); // Allow cross-origin requests from any frontend origin (useful for local development & deployment)
app.use(express.json()); // Parse incoming JSON request bodies
app.use(express.urlencoded({ extended: true }));

// Request logging helper for learning
app.use((req, res, next) => {
  console.log(`📡 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// 2. Health check route (used by hosting services like Render to check if app is alive)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    message: 'TaskFlow API is running smoothly! 🚀',
    timestamp: new Date().toISOString()
  });
});

// 3. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 4. Optionally serve frontend static files if hosted together
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// 404 Handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist.`
  });
});

// Fallback to index.html for any other route
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// 5. Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('💥 Uncaught Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

// 6. Start Server
app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`🎉 Server running on: http://localhost:${PORT}`);
  console.log(`🩺 Health check at:  http://localhost:${PORT}/api/health`);
  console.log(`===========================================`);
});
