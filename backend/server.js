const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/todos', require('./routes/todoRoutes'));

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to MERN TaskMaster Pro REST API',
    endpoints: {
      todos: '/api/todos',
      stats: '/api/todos/stats',
      health: '/api/health',
    },
    frontendApp: 'http://localhost:3000',
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'MERN Todo API is up and running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 [Server Running]: http://localhost:${PORT}`);
  console.log(`📌 [API Route]: http://localhost:${PORT}/api/todos`);
});
