require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// ── Connect Database ──
connectDB();

// ── Middleware ──
app.use(express.json());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],  // ← CHANGED
  credentials: true,
}));

// ── Base Route ──
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MediSync API is running 🏥',
    version: '1.0.0',
  });
});

// ── API Routes ──
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));

// ── Error Handling ──
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});