/**
 * Order Service Module
 * 
 * Handles all business logic related to order management:
 * - Placing new orders (BUY/SELL)
 * - Order status management
 * - Order execution logic (MARKET/LIMIT)
 * - Order cancellation
 */

const { orders, generateOrderId } = require('../models/storage');
const { ORDER_STATUS, ORDER_TYPE, ORDER_STYLE } = require('../config/constants');
const {
  OrderNotFoundError,
  OrderCannotBeCancelledError,
  PriceRequiredError,
  InvalidOrderTypeError,
  InvalidOrderStyleError
} = require('../utils/errorClasses');
const instrumentService = require('./instrumentService');
const portfolioService = require('./portfolioService');
const tradeService = require('./tradeService');

/**
 * Place a new order
 * 
 * Order Execution Logic:
 * - MARKET orders: Execute immediately at lastTradedPrice
 * - LIMIT orders:
 *   - BUY: Execute if lastTradedPrice <= limitPrice
 *   - SELL: Execute if lastTradedPrice >= limitPrice
 * 
 * State transitions: NEW → PLACED → EXECUTED
 * 
 * @param {Object} orderData - Order details
 * @param {string} orderData.userId - User ID
 * @param {string} orderData.symbol - Instrument symbol
 * @param {string} orderData.exchange - Exchange (optional, defaults to NSE)
 * @param {string} orderData.orderType - BUY or SELL
 * @param {string} orderData.orderStyle - MARKET or LIMIT
 * @param {number} orderData.quantity - Number of shares (must be > 0)
 * @param {number} orderData.price - Limit price (mandatory for LIMIT orders)
 * @returns {Object} Created order object
 */
const placeOrder = async (orderData) => {
  const {
    userId,
    symbol,
    exchange = 'NSE',
    orderType,
    orderStyle,
    quantity,
    price
  } = orderData;

  // Validate order type
  if (!Object.values(ORDER_TYPE).includes(orderType)) {
    throw new InvalidOrderTypeError(orderType);
  }

  // Validate order style
  if (!Object.values(ORDER_STYLE).includes(orderStyle)) {
    throw new InvalidOrderStyleError(orderStyle);
  }

  // Validate price for LIMIT orders
  if (orderStyle === ORDER_STYLE.LIMIT && (price === undefined || price === null)) {
    throw new PriceRequiredError();
  }

  // Validate instrument exists and get last traded price
  const instrument = instrumentService.getInstrumentBySymbolAndExchange(symbol, exchange);
  const lastTradedPrice = instrument.lastTradedPrice;

  // Determine execution price
  const executionPrice = orderStyle === ORDER_STYLE.MARKET ? lastTradedPrice : price;

  // Validate balance/holdings before placing order
  if (orderType === ORDER_TYPE.BUY) {
    // Check if user has sufficient balance
    portfolioService.validateSufficientBalance(userId, quantity * executionPrice);
  } else if (orderType === ORDER_TYPE.SELL) {
    // Check if user has sufficient holdings
    portfolioService.validateSufficientHoldings(userId, symbol, quantity);
  }

  // Generate order ID and create order
  const orderId = generateOrderId();
  const now = new Date().toISOString();

  const order = {
    orderId,
    userId,
    symbol: symbol.toUpperCase(),
    exchange: exchange.toUpperCase(),
    orderType,
    orderStyle,
    quantity,
    price: executionPrice,
    limitPrice: orderStyle === ORDER_STYLE.LIMIT ? price : null,
    status: ORDER_STATUS.NEW,
    createdAt: now,
    updatedAt: now
  };

  // Save order with NEW status
  orders.set(orderId, order);

  // Transition to PLACED
  order.status = ORDER_STATUS.PLACED;
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);

  // Attempt execution
  await attemptOrderExecution(order, lastTradedPrice);

  // Return latest order state
  return orders.get(orderId);
};

/**
 * Attempt to execute an order based on order style and market conditions
 * 
 * @param {Object} order - Order object
 * @param {number} lastTradedPrice - Current market price
 */
const attemptOrderExecution = async (order, lastTradedPrice) => {
  let shouldExecute = false;

  if (order.orderStyle === ORDER_STYLE.MARKET) {
    // MARKET orders: Execute immediately at lastTradedPrice
    shouldExecute = true;
  } else if (order.orderStyle === ORDER_STYLE.LIMIT) {
    // LIMIT orders: Check price conditions
    if (order.orderType === ORDER_TYPE.BUY) {
      // BUY LIMIT: Execute if lastTradedPrice <= limitPrice
      shouldExecute = lastTradedPrice <= order.limitPrice;
    } else if (order.orderType === ORDER_TYPE.SELL) {
      // SELL LIMIT: Execute if lastTradedPrice >= limitPrice
      shouldExecute = lastTradedPrice >= order.limitPrice;
    }
  }

  if (shouldExecute) {
    await executeOrder(order.orderId, lastTradedPrice);
  }
};

/**
 * Execute an order
 * Updates order status, creates trade record, and updates portfolio
 * 
 * @param {string} orderId - Order ID to execute
 * @param {number} executionPrice - Price at which to execute
 */
const executeOrder = async (orderId, executionPrice) => {
  const order = orders.get(orderId);
  
  if (!order) {
    throw new OrderNotFoundError(orderId);
  }

  // Update order status to EXECUTED
  order.status = ORDER_STATUS.EXECUTED;
  order.executionPrice = executionPrice;
  order.executedAt = new Date().toISOString();
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);

  // Create trade record
  const trade = tradeService.createTrade({
    orderId: order.orderId,
    userId: order.userId,
    symbol: order.symbol,
    exchange: order.exchange,
    tradeType: order.orderType,
    quantity: order.quantity,
    price: executionPrice
  });

  // Update portfolio based on order type
  if (order.orderType === ORDER_TYPE.BUY) {
    // BUY: Add holdings, deduct cash
    portfolioService.addHolding(
      order.userId,
      order.symbol,
      order.quantity,
      executionPrice
    );
    portfolioService.deductCash(order.userId, order.quantity * executionPrice);
  } else if (order.orderType === ORDER_TYPE.SELL) {
    // SELL: Reduce holdings, add cash
    portfolioService.reduceHolding(
      order.userId,
      order.symbol,
      order.quantity
    );
    portfolioService.addCash(order.userId, order.quantity * executionPrice);
  }

  return order;
};

/**
 * Get order by ID
 * @param {string} orderId - Order ID
 * @returns {Object} Order object
 * @throws {OrderNotFoundError} If order not found
 */
const getOrderById = (orderId) => {
  const order = orders.get(orderId);
  
  if (!order) {
    throw new OrderNotFoundError(orderId);
  }
  
  return order;
};

/**
 * Get all orders for a user with optional status filter
 * @param {string} userId - User ID
 * @param {string} status - Optional status filter
 * @returns {Array} Array of order objects
 */
const getOrdersByUser = (userId, status = null) => {
  let userOrders = Array.from(orders.values())
    .filter(order => order.userId === userId);
  
  if (status) {
    userOrders = userOrders.filter(
      order => order.status.toUpperCase() === status.toUpperCase()
    );
  }
  
  // Sort by creation date, newest first
  userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return userOrders;
};

/**
 * Cancel an order
 * Only orders with status NEW or PLACED can be cancelled
 * 
 * @param {string} orderId - Order ID to cancel
 * @param {string} userId - User ID (for authorization)
 * @returns {Object} Updated order object
 * @throws {OrderNotFoundError} If order not found
 * @throws {OrderCannotBeCancelledError} If order already executed/cancelled
 */
const cancelOrder = (orderId, userId) => {
  const order = orders.get(orderId);
  
  if (!order) {
    throw new OrderNotFoundError(orderId);
  }
  
  // Check if order belongs to user
  if (order.userId !== userId) {
    throw new OrderNotFoundError(orderId); // Hide existence from other users
  }
  
  // Check if order can be cancelled
  if (order.status === ORDER_STATUS.EXECUTED) {
    throw new OrderCannotBeCancelledError(orderId, ORDER_STATUS.EXECUTED);
  }
  
  if (order.status === ORDER_STATUS.CANCELLED) {
    throw new OrderCannotBeCancelledError(orderId, ORDER_STATUS.CANCELLED);
  }
  
  // Cancel the order
  order.status = ORDER_STATUS.CANCELLED;
  order.cancelledAt = new Date().toISOString();
  order.updatedAt = new Date().toISOString();
  orders.set(orderId, order);
  
  return order;
};

/**
 * Get order statistics for a user
 * @param {string} userId - User ID
 * @returns {Object} Order statistics
 */
const getOrderStats = (userId) => {
  const userOrders = Array.from(orders.values())
    .filter(order => order.userId === userId);
  
  return {
    total: userOrders.length,
    new: userOrders.filter(o => o.status === ORDER_STATUS.NEW).length,
    placed: userOrders.filter(o => o.status === ORDER_STATUS.PLACED).length,
    executed: userOrders.filter(o => o.status === ORDER_STATUS.EXECUTED).length,
    cancelled: userOrders.filter(o => o.status === ORDER_STATUS.CANCELLED).length
  };
};

module.exports = {
  placeOrder,
  getOrderById,
  getOrdersByUser,
  cancelOrder,
  getOrderStats,
  executeOrder,
  attemptOrderExecution
};
