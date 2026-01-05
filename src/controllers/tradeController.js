/**
 * Trade Controller
 * 
 * Handles HTTP requests for trade-related endpoints:
 * - GET /api/v1/trades - Fetch list of executed trades
 * - GET /api/v1/trades/:tradeId - Get trade by ID
 * - GET /api/v1/trades/stats - Get trade statistics
 */

const tradeService = require('../services/tradeService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * @swagger
 * /api/v1/trades:
 *   get:
 *     summary: Fetch list of executed trades
 *     tags: [Trades]
 *     parameters:
 *       - in: query
 *         name: symbol
 *         schema:
 *           type: string
 *         description: Filter by symbol
 *       - in: query
 *         name: tradeType
 *         schema:
 *           type: string
 *           enum: [BUY, SELL]
 *         description: Filter by trade type
 *       - in: query
 *         name: fromDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter trades from this date
 *       - in: query
 *         name: toDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter trades until this date
 *     responses:
 *       200:
 *         description: List of executed trades
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     trades:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Trade'
 *                     count:
 *                       type: integer
 */
const getTrades = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { symbol, tradeType, fromDate, toDate } = req.query;
    
    const filters = {};
    if (symbol) filters.symbol = symbol;
    if (tradeType) filters.tradeType = tradeType;
    if (fromDate) filters.fromDate = fromDate;
    if (toDate) filters.toDate = toDate;
    
    const trades = tradeService.getTradesByUser(userId, filters);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        trades,
        count: trades.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/trades/{tradeId}:
 *   get:
 *     summary: Get trade by ID
 *     tags: [Trades]
 *     parameters:
 *       - in: path
 *         name: tradeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Trade ID
 *     responses:
 *       200:
 *         description: Trade details
 *       404:
 *         description: Trade not found
 */
const getTradeById = async (req, res, next) => {
  try {
    const { tradeId } = req.params;
    
    const trade = tradeService.getTradeById(tradeId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: trade
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/trades/stats:
 *   get:
 *     summary: Get trade statistics
 *     tags: [Trades]
 *     responses:
 *       200:
 *         description: Trade statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalTrades:
 *                       type: integer
 *                     buyTrades:
 *                       type: integer
 *                     sellTrades:
 *                       type: integer
 *                     totalBuyValue:
 *                       type: number
 *                     totalSellValue:
 *                       type: number
 *                     netTradeValue:
 *                       type: number
 */
const getTradeStats = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const stats = tradeService.getTradeStats(userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/trades/order/{orderId}:
 *   get:
 *     summary: Get trades by order ID
 *     tags: [Trades]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Trades for the order
 */
const getTradesByOrderId = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    const trades = tradeService.getTradesByOrderId(orderId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        trades,
        count: trades.length
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTrades,
  getTradeById,
  getTradeStats,
  getTradesByOrderId
};
