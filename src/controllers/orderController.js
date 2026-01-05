/**
 * Order Controller
 * 
 * Handles HTTP requests for order-related endpoints:
 * - POST /api/v1/orders - Place a new order
 * - GET /api/v1/orders - Get all orders
 * - GET /api/v1/orders/:orderId - Get order by ID
 * - PUT /api/v1/orders/:orderId/cancel - Cancel an order
 */

const orderService = require('../services/orderService');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../config/constants');

/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     summary: Place a new order
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - symbol
 *               - orderType
 *               - orderStyle
 *               - quantity
 *             properties:
 *               symbol:
 *                 type: string
 *                 example: RELIANCE
 *               exchange:
 *                 type: string
 *                 enum: [NSE, BSE]
 *                 default: NSE
 *               orderType:
 *                 type: string
 *                 enum: [BUY, SELL]
 *               orderStyle:
 *                 type: string
 *                 enum: [MARKET, LIMIT]
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               price:
 *                 type: number
 *                 description: Mandatory for LIMIT orders
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Validation error or insufficient balance/holdings
 *       404:
 *         description: Instrument not found
 */
const placeOrder = async (req, res, next) => {
  try {
    const { symbol, exchange, orderType, orderStyle, quantity, price } = req.body;
    const userId = req.userId; // Set by auth middleware
    
    const order = await orderService.placeOrder({
      userId,
      symbol,
      exchange: exchange || 'NSE',
      orderType,
      orderStyle,
      quantity,
      price
    });
    
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: {
        message: SUCCESS_MESSAGES.ORDER_PLACED,
        order
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders for the user
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [NEW, PLACED, EXECUTED, CANCELLED]
 *         description: Filter by order status
 *     responses:
 *       200:
 *         description: List of orders
 */
const getOrders = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { status } = req.query;
    
    const orders = orderService.getOrdersByUser(userId, status);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        orders,
        count: orders.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/orders/{orderId}:
 *   get:
 *     summary: Get order status by ID
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const order = orderService.getOrderById(orderId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/orders/{orderId}/cancel:
 *   put:
 *     summary: Cancel an order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID to cancel
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order cannot be cancelled
 *       404:
 *         description: Order not found
 */
const cancelOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const userId = req.userId;
    
    const order = orderService.cancelOrder(orderId, userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        message: SUCCESS_MESSAGES.ORDER_CANCELLED,
        order
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/orders/stats:
 *   get:
 *     summary: Get order statistics
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: Order statistics
 */
const getOrderStats = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const stats = orderService.getOrderStats(userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  getOrderStats
};
