import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';

import { db } from './db.js';
import apiRouter from './routes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Configure CORS for local react client (usually running on port 5173 / Vite default)
const corsOptions = {
  origin: '*', // For dev ease, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Socket.io initialization
const io = new Server(server, {
  cors: corsOptions
});

const JWT_SECRET = process.env.JWT_SECRET || 'skillswap-super-secret-key-12345';

// Socket connection handling
io.on('connection', (socket) => {
  console.log('A client connected via WebSockets:', socket.id);

  // Authenticate socket connection
  socket.on('authenticate', (token) => {
    try {
      if (!token) return;
      const decoded = jwt.verify(token, JWT_SECRET);
      // Join a room unique to the user ID to send private real-time updates
      socket.join(decoded.userId);
      console.log(`Socket ${socket.id} authenticated for user: ${decoded.userId}`);
      socket.emit('authenticated', { success: true });
    } catch (err) {
      console.warn('Invalid token for socket client:', err.message);
      socket.emit('authenticated', { success: false, message: 'Invalid token' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Expose Socket.io to route handlers
app.set('socketio', io);

// API Routes
app.use('/api', apiRouter);

// Basic health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    database: db.isMongo ? 'MongoDB' : 'Local JSON DB File',
    timestamp: new Date()
  });
});

// Boot Server
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';

const startServer = async () => {
  // Connect database
  await db.connect(MONGODB_URI);
  
  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  SkillSwap Server is running on http://localhost:${PORT}`);
    console.log(`  Real-time Socket.IO enabled`);
    console.log(`  Running in mode: ${db.isMongo ? 'MongoDB' : 'Local File Fallback'}`);
    console.log(`====================================================`);
  });
};

startServer().catch(err => {
  console.error("Critical server boot failure:", err);
});
