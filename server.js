/**
 * Trading SDK Wrapper - Main Entry Point
 * Bajaj Broking Campus Hiring Assignment
 * 
 * This server provides REST APIs for:
 * - Viewing tradable instruments
 * - Placing buy/sell orders
 * - Checking order status
 * - Viewing executed trades
 * - Fetching portfolio holdings
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

// Import configurations
const swaggerSpec = require('./src/config/swagger');

// Import routes
const routes = require('./src/routes');

// Import middleware
const errorHandler = require('./src/middleware/errorHandler');
const { logger, stream } = require('./src/middleware/logger');

// Import mock data initializer
const { initializeMockData } = require('./src/models/mockData');

// Create Express application
const app = express();

// Environment variables with defaults
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging using Morgan
app.use(morgan('combined', { stream }));

// Swagger API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Trading SDK API Documentation'
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: NODE_ENV
    }
  });
});

// API routes
app.use('/api/v1', routes);

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`
    }
  });
});

// Centralized error handling middleware
app.use(errorHandler);

// Initialize mock data and start server
const startServer = async () => {
  try {
    // Initialize mock instruments, portfolio, and user balance
    initializeMockData();
    logger.info('Mock data initialized successfully');

    app.listen(PORT, () => {
      logger.info(`Trading SDK Server running on port ${PORT}`);
      logger.info(`Environment: ${NODE_ENV}`);
      logger.info(`API Documentation: http://localhost:${PORT}/api-docs`);
      logger.info(`Health Check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Only start the server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

// Export app for testing
module.exports = app;
