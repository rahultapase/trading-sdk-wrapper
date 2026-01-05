/**
 * In-Memory Storage Module
 * 
 * This module provides centralized in-memory storage using JavaScript Maps
 * for all trading data: instruments, orders, trades, portfolio, and user balance.
 * 
 * In a production environment, this would be replaced with a real database.
 */

/**
 * Storage for tradable instruments
 * Key: symbol (e.g., "RELIANCE")
 * Value: Instrument object { symbol, exchange, instrumentType, lastTradedPrice }
 */
const instruments = new Map();

/**
 * Storage for orders
 * Key: orderId (UUID string)
 * Value: Order object { orderId, userId, symbol, exchange, orderType, orderStyle, quantity, price, status, createdAt, updatedAt }
 */
const orders = new Map();

/**
 * Storage for executed trades
 * Key: tradeId (UUID string)
 * Value: Trade object { tradeId, orderId, userId, symbol, exchange, tradeType, quantity, price, executedAt }
 */
const trades = new Map();

/**
 * Storage for user portfolio holdings
 * Key: `${userId}_${symbol}` (e.g., "user123_RELIANCE")
 * Value: Holding object { userId, symbol, quantity, averagePrice, currentValue }
 */
const portfolio = new Map();

/**
 * Storage for user cash balance
 * Key: userId (e.g., "user123")
 * Value: Balance object { userId, availableCash, blockedCash, totalCash }
 */
const userBalance = new Map();

/**
 * Counter for generating sequential order IDs
 */
let orderIdCounter = 1000;

/**
 * Counter for generating sequential trade IDs
 */
let tradeIdCounter = 5000;

/**
 * Generate a unique order ID
 * @returns {string} Unique order ID in format "ORD-XXXXX"
 */
const generateOrderId = () => {
  orderIdCounter += 1;
  return `ORD-${orderIdCounter}`;
};

/**
 * Generate a unique trade ID
 * @returns {string} Unique trade ID in format "TRD-XXXXX"
 */
const generateTradeId = () => {
  tradeIdCounter += 1;
  return `TRD-${tradeIdCounter}`;
};

/**
 * Clear all storage (useful for testing)
 */
const clearAllStorage = () => {
  instruments.clear();
  orders.clear();
  trades.clear();
  portfolio.clear();
  userBalance.clear();
  orderIdCounter = 1000;
  tradeIdCounter = 5000;
};

module.exports = {
  instruments,
  orders,
  trades,
  portfolio,
  userBalance,
  generateOrderId,
  generateTradeId,
  clearAllStorage
};
