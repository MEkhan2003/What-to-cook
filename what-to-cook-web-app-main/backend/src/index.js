const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/db');
const updateSchema = require('./config/schema');
const authRoutes = require('./routes/authRoutes');
const commentRoutes = require('./routes/commentRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

// Load environment variables
require('dotenv').config();

// Initialize express app
const app = express();

// Handle CORS preflight requests
app.options('*', cors());

// For development - allow all origins
app.use(cors({
  origin: '*', // Allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Parse JSON request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test database connection and initialize tables
const initializeDatabase = async () => {
  try {
    await testConnection();
    await updateSchema();
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
};

initializeDatabase();

// Root route for connection testing
app.get('/', (req, res) => {
  res.json({ message: "Recipe Finder API is running" });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/favorites', favoriteRoutes);

// Start server
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});