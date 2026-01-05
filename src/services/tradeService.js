/**
 * Trade Service Module
 * 
 * Handles all business logic related to executed trades:
 * - Creating trade records
 * - Fetching trade history
 * - Trade retrieval by ID
 */

const { trades, generateTradeId } = require('../models/storage');
const { TradeNotFoundError } = require('../utils/errorClasses');

/**
 * Create a new trade record
 * Called when an order is executed
 * 
 * @param {Object} tradeData - Trade details
 * @param {string} tradeData.orderId - Associated order ID
 * @param {string} tradeData.userId - User ID
 * @param {string} tradeData.symbol - Instrument symbol
 * @param {string} tradeData.exchange - Exchange
 * @param {string} tradeData.tradeType - BUY or SELL
 * @param {number} tradeData.quantity - Number of shares traded
 * @param {number} tradeData.price - Execution price per share
 * @returns {Object} Created trade object
 */
const createTrade = (tradeData) => {
  const {
    orderId,
    userId,
    symbol,
    exchange,
    tradeType,
    quantity,
    price
  } = tradeData;

  const tradeId = generateTradeId();
  const now = new Date().toISOString();

  const trade = {
    tradeId,
    orderId,
    userId,
    symbol: symbol.toUpperCase(),
    exchange: exchange.toUpperCase(),
    tradeType,
    quantity,
    price: parseFloat(price.toFixed(2)),
    tradeValue: parseFloat((quantity * price).toFixed(2)),
    executedAt: now
  };

  trades.set(tradeId, trade);

  return trade;
};

/**
 * Get trade by ID
 * @param {string} tradeId - Trade ID
 * @returns {Object} Trade object
 * @throws {TradeNotFoundError} If trade not found
 */
const getTradeById = (tradeId) => {
  const trade = trades.get(tradeId);
  
  if (!trade) {
    throw new TradeNotFoundError(tradeId);
  }
  
  return trade;
};

/**
 * Get all trades for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters { symbol, tradeType, fromDate, toDate }
 * @returns {Array} Array of trade objects
 */
const getTradesByUser = (userId, filters = {}) => {
  let userTrades = Array.from(trades.values())
    .filter(trade => trade.userId === userId);

  // Apply filters
  if (filters.symbol) {
    userTrades = userTrades.filter(
      trade => trade.symbol.toUpperCase() === filters.symbol.toUpperCase()
    );
  }

  if (filters.tradeType) {
    userTrades = userTrades.filter(
      trade => trade.tradeType.toUpperCase() === filters.tradeType.toUpperCase()
    );
  }

  if (filters.fromDate) {
    const fromDate = new Date(filters.fromDate);
    userTrades = userTrades.filter(
      trade => new Date(trade.executedAt) >= fromDate
    );
  }

  if (filters.toDate) {
    const toDate = new Date(filters.toDate);
    userTrades = userTrades.filter(
      trade => new Date(trade.executedAt) <= toDate
    );
  }

  // Sort by execution date, newest first
  userTrades.sort((a, b) => new Date(b.executedAt) - new Date(a.executedAt));

  return userTrades;
};

/**
 * Get trades by order ID
 * @param {string} orderId - Order ID
 * @returns {Array} Array of trade objects for the order
 */
const getTradesByOrderId = (orderId) => {
  return Array.from(trades.values())
    .filter(trade => trade.orderId === orderId);
};

/**
 * Get trade statistics for a user
 * @param {string} userId - User ID
 * @returns {Object} Trade statistics
 */
const getTradeStats = (userId) => {
  const userTrades = Array.from(trades.values())
    .filter(trade => trade.userId === userId);

  const buyTrades = userTrades.filter(t => t.tradeType === 'BUY');
  const sellTrades = userTrades.filter(t => t.tradeType === 'SELL');

  const totalBuyValue = buyTrades.reduce((sum, t) => sum + t.tradeValue, 0);
  const totalSellValue = sellTrades.reduce((sum, t) => sum + t.tradeValue, 0);

  return {
    totalTrades: userTrades.length,
    buyTrades: buyTrades.length,
    sellTrades: sellTrades.length,
    totalBuyValue: parseFloat(totalBuyValue.toFixed(2)),
    totalSellValue: parseFloat(totalSellValue.toFixed(2)),
    netTradeValue: parseFloat((totalSellValue - totalBuyValue).toFixed(2))
  };
};

/**
 * Get count of trades for a user
 * @param {string} userId - User ID
 * @returns {number} Number of trades
 */
const getTradeCount = (userId) => {
  return Array.from(trades.values())
    .filter(trade => trade.userId === userId)
    .length;
};

module.exports = {
  createTrade,
  getTradeById,
  getTradesByUser,
  getTradesByOrderId,
  getTradeStats,
  getTradeCount
};
