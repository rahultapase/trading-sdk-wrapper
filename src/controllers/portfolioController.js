/**
 * Portfolio Controller
 * 
 * Handles HTTP requests for portfolio-related endpoints:
 * - GET /api/v1/portfolio - Fetch current portfolio holdings
 * - GET /api/v1/portfolio/summary - Get portfolio summary with P&L
 * - GET /api/v1/portfolio/balance - Get cash balance
 */

const portfolioService = require('../services/portfolioService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * @swagger
 * /api/v1/portfolio:
 *   get:
 *     summary: Fetch current portfolio holdings
 *     tags: [Portfolio]
 *     responses:
 *       200:
 *         description: Portfolio holdings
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
 *                     holdings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Holding'
 *                     count:
 *                       type: integer
 */
const getPortfolio = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const holdings = portfolioService.getPortfolioHoldings(userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        holdings,
        count: holdings.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/portfolio/summary:
 *   get:
 *     summary: Get portfolio summary with total value and P&L
 *     tags: [Portfolio]
 *     responses:
 *       200:
 *         description: Portfolio summary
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
 *                     userId:
 *                       type: string
 *                     cashBalance:
 *                       type: number
 *                     holdingsCount:
 *                       type: integer
 *                     totalInvestment:
 *                       type: number
 *                     totalCurrentValue:
 *                       type: number
 *                     totalPnL:
 *                       type: number
 *                     pnlPercentage:
 *                       type: number
 *                     portfolioValue:
 *                       type: number
 */
const getPortfolioSummary = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const summary = portfolioService.getPortfolioSummary(userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/portfolio/balance:
 *   get:
 *     summary: Get user's cash balance
 *     tags: [Portfolio]
 *     responses:
 *       200:
 *         description: Cash balance details
 */
const getBalance = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    const balance = portfolioService.getUserBalance(userId);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: balance
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/portfolio/holdings/{symbol}:
 *   get:
 *     summary: Get holding for a specific symbol
 *     tags: [Portfolio]
 *     parameters:
 *       - in: path
 *         name: symbol
 *         required: true
 *         schema:
 *           type: string
 *         description: Instrument symbol
 *     responses:
 *       200:
 *         description: Holding details
 *       404:
 *         description: No holding found for symbol
 */
const getHoldingBySymbol = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { symbol } = req.params;
    
    const holding = portfolioService.getHolding(userId, symbol);
    
    if (!holding) {
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          message: `No holdings found for ${symbol.toUpperCase()}`,
          holding: null
        }
      });
    }
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: holding
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPortfolio,
  getPortfolioSummary,
  getBalance,
  getHoldingBySymbol
};
