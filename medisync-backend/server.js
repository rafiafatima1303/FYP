const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');

const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// ─── Create HTTP server & attach Socket.io ────────────────────────────────
const httpServer = http.createServer(app);

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
];
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  },
});

// ─── Socket.io room management ────────────────────────────────────────────
// Each logged-in user joins a private room named after their userId.
// Doctor room  →  "doctor:<doctorUserId>"
// Patient room →  "patient:<patientUserId>"

io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Client calls this right after connecting, passing their userId & role
  socket.on('join', ({ userId, role }) => {
    if (!userId || !role) return;
    const room = `${role}:${userId}`;
    socket.join(room);
    console.log(`[Socket.io] ${role} ${userId} joined room: ${room}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// ─── Attach io to every request so controllers can emit events ────────────
app.use((req, _res, next) => {
  req.io = io;
  next();
});

// ─── Connect DB ───────────────────────────────────────────────────────────
connectDB();

// ─── CORS & body parser ───────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error('Cross-Origin Request Blocked by MediSync Core Security'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/recommendations', recommendationRoutes);

// ─── Error handlers ───────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`============================================================`);
  console.log(`[MediSync Core] Server running on http://localhost:${PORT}`);
  console.log(`[MediSync Core] Socket.io real-time engine: ACTIVE`);
  console.log(`============================================================`);
});