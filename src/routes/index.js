/**
 * Routes Index
 * 
 * Combines all API routes and applies common middleware.
 * 
 * API Endpoints:
 * 
 * Instruments:
 *   GET /api/v1/instruments          - Fetch list of tradable instruments
 *   GET /api/v1/instruments/:symbol  - Get instrument by symbol
 * 
 * Orders:
 *   POST /api/v1/orders              - Place a new order
 *   GET  /api/v1/orders              - Get all orders (with optional status filter)
 *   GET  /api/v1/orders/stats        - Get order statistics
 *   GET  /api/v1/orders/:orderId     - Get order by ID
 *   PUT  /api/v1/orders/:orderId/cancel - Cancel an order
 * 
 * Trades:
 *   GET /api/v1/trades               - Fetch list of executed trades
 *   GET /api/v1/trades/stats         - Get trade statistics
 *   GET /api/v1/trades/:tradeId      - Get trade by ID
 *   GET /api/v1/trades/order/:orderId - Get trades by order ID
 * 
 * Portfolio:
 *   GET /api/v1/portfolio            - Fetch current portfolio holdings
 *   GET /api/v1/portfolio/summary    - Get portfolio summary with P&L
 *   GET /api/v1/portfolio/balance    - Get cash balance
 *   GET /api/v1/portfolio/holdings/:symbol - Get holding by symbol
 */

const express = require('express');
const router = express.Router();

// Import controllers
const instrumentController = require('../controllers/instrumentController');
const orderController = require('../controllers/orderController');
const portfolioController = require('../controllers/portfolioController');
const tradeController = require('../controllers/tradeController');

// Import middleware
const authMock = require('../middleware/authMock');
const { validatePlaceOrder } = require('../middleware/validator');

// Apply mock authentication to all routes
router.use(authMock);

// ============================================
// INSTRUMENT ROUTES
// ============================================

/**
 * @route GET /api/v1/instruments
 * @desc Fetch list of tradable instruments
 * @access Public (mock auth)
 */
router.get('/instruments', instrumentController.getInstruments);

/**
 * @route GET /api/v1/instruments/:symbol
 * @desc Get instrument by symbol
 * @access Public (mock auth)
 */
router.get('/instruments/:symbol', instrumentController.getInstrumentBySymbol);

// ============================================
// ORDER ROUTES
// ============================================

/**
 * @route POST /api/v1/orders
 * @desc Place a new order
 * @access Private (mock auth)
 */
router.post('/orders', validatePlaceOrder, orderController.placeOrder);

/**
 * @route GET /api/v1/orders
 * @desc Get all orders for user
 * @access Private (mock auth)
 */
router.get('/orders', orderController.getOrders);

/**
 * @route GET /api/v1/orders/stats
 * @desc Get order statistics
 * @access Private (mock auth)
 * @note Must be before :orderId route
 */
router.get('/orders/stats', orderController.getOrderStats);

/**
 * @route GET /api/v1/orders/:orderId
 * @desc Get order by ID
 * @access Private (mock auth)
 */
router.get('/orders/:orderId', orderController.getOrderById);

/**
 * @route PUT /api/v1/orders/:orderId/cancel
 * @desc Cancel an order
 * @access Private (mock auth)
 */
router.put('/orders/:orderId/cancel', orderController.cancelOrder);

// ============================================
// TRADE ROUTES
// ============================================

/**
 * @route GET /api/v1/trades
 * @desc Fetch list of executed trades
 * @access Private (mock auth)
 */
router.get('/trades', tradeController.getTrades);

/**
 * @route GET /api/v1/trades/stats
 * @desc Get trade statistics
 * @access Private (mock auth)
 * @note Must be before :tradeId route
 */
router.get('/trades/stats', tradeController.getTradeStats);

/**
 * @route GET /api/v1/trades/order/:orderId
 * @desc Get trades by order ID
 * @access Private (mock auth)
 */
router.get('/trades/order/:orderId', tradeController.getTradesByOrderId);

/**
 * @route GET /api/v1/trades/:tradeId
 * @desc Get trade by ID
 * @access Private (mock auth)
 */
router.get('/trades/:tradeId', tradeController.getTradeById);

// ============================================
// PORTFOLIO ROUTES
// ============================================

/**
 * @route GET /api/v1/portfolio
 * @desc Fetch current portfolio holdings
 * @access Private (mock auth)
 */
router.get('/portfolio', portfolioController.getPortfolio);

/**
 * @route GET /api/v1/portfolio/summary
 * @desc Get portfolio summary with P&L
 * @access Private (mock auth)
 */
router.get('/portfolio/summary', portfolioController.getPortfolioSummary);

/**
 * @route GET /api/v1/portfolio/balance
 * @desc Get cash balance
 * @access Private (mock auth)
 */
router.get('/portfolio/balance', portfolioController.getBalance);

/**
 * @route GET /api/v1/portfolio/holdings/:symbol
 * @desc Get holding for specific symbol
 * @access Private (mock auth)
 */
router.get('/portfolio/holdings/:symbol', portfolioController.getHoldingBySymbol);

module.exports = router;
