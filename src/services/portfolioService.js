/**
 * Portfolio Service Module
 * 
 * Handles all business logic related to portfolio management:
 * - Fetching portfolio holdings
 * - Balance management (cash)
 * - Holdings management (add/reduce)
 * - Portfolio valuation
 */

const { portfolio, userBalance } = require('../models/storage');
const { InsufficientBalanceError, InsufficientHoldingsError } = require('../utils/errorClasses');
const instrumentService = require('./instrumentService');

/**
 * Get user's available cash balance
 * @param {string} userId - User ID
 * @returns {Object} Balance object
 */
const getUserBalance = (userId) => {
  const balance = userBalance.get(userId);
  
  if (!balance) {
    // Initialize with zero balance if not exists
    const newBalance = {
      userId,
      availableCash: 0,
      blockedCash: 0,
      totalCash: 0,
      updatedAt: new Date().toISOString()
    };
    userBalance.set(userId, newBalance);
    return newBalance;
  }
  
  return balance;
};

/**
 * Validate if user has sufficient balance for a purchase
 * @param {string} userId - User ID
 * @param {number} requiredAmount - Amount required
 * @throws {InsufficientBalanceError} If balance is insufficient
 */
const validateSufficientBalance = (userId, requiredAmount) => {
  const balance = getUserBalance(userId);
  
  if (balance.availableCash < requiredAmount) {
    throw new InsufficientBalanceError(requiredAmount, balance.availableCash);
  }
  
  return true;
};

/**
 * Validate if user has sufficient holdings for a sale
 * @param {string} userId - User ID
 * @param {string} symbol - Instrument symbol
 * @param {number} requiredQuantity - Quantity to sell
 * @throws {InsufficientHoldingsError} If holdings are insufficient
 */
const validateSufficientHoldings = (userId, symbol, requiredQuantity) => {
  const holdingKey = `${userId}_${symbol.toUpperCase()}`;
  const holding = portfolio.get(holdingKey);
  
  const availableQuantity = holding ? holding.quantity : 0;
  
  if (availableQuantity < requiredQuantity) {
    throw new InsufficientHoldingsError(symbol, requiredQuantity, availableQuantity);
  }
  
  return true;
};

/**
 * Deduct cash from user's balance (after BUY order execution)
 * @param {string} userId - User ID
 * @param {number} amount - Amount to deduct
 */
const deductCash = (userId, amount) => {
  const balance = getUserBalance(userId);
  
  balance.availableCash -= amount;
  balance.totalCash = balance.availableCash + balance.blockedCash;
  balance.updatedAt = new Date().toISOString();
  
  userBalance.set(userId, balance);
  
  return balance;
};

/**
 * Add cash to user's balance (after SELL order execution)
 * @param {string} userId - User ID
 * @param {number} amount - Amount to add
 */
const addCash = (userId, amount) => {
  const balance = getUserBalance(userId);
  
  balance.availableCash += amount;
  balance.totalCash = balance.availableCash + balance.blockedCash;
  balance.updatedAt = new Date().toISOString();
  
  userBalance.set(userId, balance);
  
  return balance;
};

/**
 * Add holdings to portfolio (after BUY order execution)
 * Calculates new average price if adding to existing holding
 * 
 * Average Price Calculation:
 * newAvgPrice = (existingQty * existingAvgPrice + newQty * newPrice) / (existingQty + newQty)
 * 
 * @param {string} userId - User ID
 * @param {string} symbol - Instrument symbol
 * @param {number} quantity - Quantity bought
 * @param {number} price - Purchase price per share
 */
const addHolding = (userId, symbol, quantity, price) => {
  const holdingKey = `${userId}_${symbol.toUpperCase()}`;
  const existingHolding = portfolio.get(holdingKey);
  
  if (existingHolding) {
    // Calculate new average price
    const totalCost = (existingHolding.quantity * existingHolding.averagePrice) + (quantity * price);
    const newQuantity = existingHolding.quantity + quantity;
    const newAveragePrice = totalCost / newQuantity;
    
    // Get current market price for valuation
    let currentPrice;
    try {
      currentPrice = instrumentService.getLastTradedPrice(symbol);
    } catch (error) {
      currentPrice = price; // Fallback to purchase price
    }
    
    existingHolding.quantity = newQuantity;
    existingHolding.averagePrice = parseFloat(newAveragePrice.toFixed(2));
    existingHolding.currentValue = parseFloat((newQuantity * currentPrice).toFixed(2));
    existingHolding.updatedAt = new Date().toISOString();
    
    portfolio.set(holdingKey, existingHolding);
    
    return existingHolding;
  } else {
    // Create new holding
    let currentPrice;
    try {
      currentPrice = instrumentService.getLastTradedPrice(symbol);
    } catch (error) {
      currentPrice = price;
    }
    
    const newHolding = {
      userId,
      symbol: symbol.toUpperCase(),
      quantity,
      averagePrice: parseFloat(price.toFixed(2)),
      currentValue: parseFloat((quantity * currentPrice).toFixed(2)),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    portfolio.set(holdingKey, newHolding);
    
    return newHolding;
  }
};

/**
 * Reduce holdings from portfolio (after SELL order execution)
 * Removes holding entirely if quantity becomes zero
 * 
 * @param {string} userId - User ID
 * @param {string} symbol - Instrument symbol
 * @param {number} quantity - Quantity sold
 */
const reduceHolding = (userId, symbol, quantity) => {
  const holdingKey = `${userId}_${symbol.toUpperCase()}`;
  const holding = portfolio.get(holdingKey);
  
  if (!holding) {
    throw new InsufficientHoldingsError(symbol, quantity, 0);
  }
  
  const newQuantity = holding.quantity - quantity;
  
  if (newQuantity <= 0) {
    // Remove holding if quantity becomes zero or negative
    portfolio.delete(holdingKey);
    return null;
  } else {
    // Update holding with reduced quantity
    let currentPrice;
    try {
      currentPrice = instrumentService.getLastTradedPrice(symbol);
    } catch (error) {
      currentPrice = holding.averagePrice;
    }
    
    holding.quantity = newQuantity;
    holding.currentValue = parseFloat((newQuantity * currentPrice).toFixed(2));
    holding.updatedAt = new Date().toISOString();
    
    portfolio.set(holdingKey, holding);
    
    return holding;
  }
};

/**
 * Get all holdings for a user
 * @param {string} userId - User ID
 * @returns {Array} Array of holding objects with updated current values
 */
const getPortfolioHoldings = (userId) => {
  const holdings = [];
  
  for (const [key, holding] of portfolio) {
    if (holding.userId === userId) {
      // Update current value with latest market price
      let currentPrice;
      try {
        currentPrice = instrumentService.getLastTradedPrice(holding.symbol);
      } catch (error) {
        currentPrice = holding.averagePrice;
      }
      
      holdings.push({
        ...holding,
        currentValue: parseFloat((holding.quantity * currentPrice).toFixed(2)),
        lastTradedPrice: currentPrice
      });
    }
  }
  
  return holdings;
};

/**
 * Get portfolio summary including total value and P&L
 * @param {string} userId - User ID
 * @returns {Object} Portfolio summary
 */
const getPortfolioSummary = (userId) => {
  const holdings = getPortfolioHoldings(userId);
  const balance = getUserBalance(userId);
  
  let totalInvestment = 0;
  let totalCurrentValue = 0;
  
  holdings.forEach(holding => {
    totalInvestment += holding.quantity * holding.averagePrice;
    totalCurrentValue += holding.currentValue;
  });
  
  const totalPnL = totalCurrentValue - totalInvestment;
  const pnlPercentage = totalInvestment > 0 
    ? ((totalPnL / totalInvestment) * 100) 
    : 0;
  
  return {
    userId,
    cashBalance: parseFloat(balance.availableCash.toFixed(2)),
    holdingsCount: holdings.length,
    totalInvestment: parseFloat(totalInvestment.toFixed(2)),
    totalCurrentValue: parseFloat(totalCurrentValue.toFixed(2)),
    totalPnL: parseFloat(totalPnL.toFixed(2)),
    pnlPercentage: parseFloat(pnlPercentage.toFixed(2)),
    portfolioValue: parseFloat((balance.availableCash + totalCurrentValue).toFixed(2)),
    updatedAt: new Date().toISOString()
  };
};

/**
 * Get a specific holding
 * @param {string} userId - User ID
 * @param {string} symbol - Instrument symbol
 * @returns {Object|null} Holding object or null
 */
const getHolding = (userId, symbol) => {
  const holdingKey = `${userId}_${symbol.toUpperCase()}`;
  const holding = portfolio.get(holdingKey);
  
  if (!holding) {
    return null;
  }
  
  // Update current value
  let currentPrice;
  try {
    currentPrice = instrumentService.getLastTradedPrice(symbol);
  } catch (error) {
    currentPrice = holding.averagePrice;
  }
  
  return {
    ...holding,
    currentValue: parseFloat((holding.quantity * currentPrice).toFixed(2)),
    lastTradedPrice: currentPrice
  };
};

module.exports = {
  getUserBalance,
  validateSufficientBalance,
  validateSufficientHoldings,
  deductCash,
  addCash,
  addHolding,
  reduceHolding,
  getPortfolioHoldings,
  getPortfolioSummary,
  getHolding
};
