/**
 * Custom Error Classes Module
 * 
 * Defines custom error classes for consistent error handling across the application.
 * Each error class includes:
 * - Error code for programmatic identification
 * - HTTP status code for proper API responses
 * - Descriptive message for debugging
 */

const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

/**
 * Base Application Error
 * Parent class for all custom errors
 */
class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true; // Distinguishes operational errors from programming errors
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error
 * Thrown when request data fails validation
 * HTTP Status: 400 Bad Request
 */
class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR);
    this.name = 'ValidationError';
    this.details = details; // Additional validation details (e.g., field-specific errors)
  }
}

/**
 * Insufficient Balance Error
 * Thrown when user doesn't have enough cash for a BUY order
 * HTTP Status: 400 Bad Request
 */
class InsufficientBalanceError extends AppError {
  constructor(required, available) {
    const message = `Insufficient balance. Required: ₹${required.toFixed(2)}, Available: ₹${available.toFixed(2)}`;
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.INSUFFICIENT_BALANCE);
    this.name = 'InsufficientBalanceError';
    this.required = required;
    this.available = available;
  }
}

/**
 * Insufficient Holdings Error
 * Thrown when user doesn't have enough shares for a SELL order
 * HTTP Status: 400 Bad Request
 */
class InsufficientHoldingsError extends AppError {
  constructor(symbol, required, available) {
    const message = `Insufficient holdings for ${symbol}. Required: ${required}, Available: ${available}`;
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.INSUFFICIENT_HOLDINGS);
    this.name = 'InsufficientHoldingsError';
    this.symbol = symbol;
    this.required = required;
    this.available = available;
  }
}

/**
 * Order Not Found Error
 * Thrown when requested order doesn't exist
 * HTTP Status: 404 Not Found
 */
class OrderNotFoundError extends AppError {
  constructor(orderId) {
    super(`Order not found: ${orderId}`, HTTP_STATUS.NOT_FOUND, ERROR_CODES.ORDER_NOT_FOUND);
    this.name = 'OrderNotFoundError';
    this.orderId = orderId;
  }
}

/**
 * Instrument Not Found Error
 * Thrown when requested instrument doesn't exist
 * HTTP Status: 404 Not Found
 */
class InstrumentNotFoundError extends AppError {
  constructor(symbol, exchange = null) {
    const identifier = exchange ? `${symbol} on ${exchange}` : symbol;
    super(`Instrument not found: ${identifier}`, HTTP_STATUS.NOT_FOUND, ERROR_CODES.INSTRUMENT_NOT_FOUND);
    this.name = 'InstrumentNotFoundError';
    this.symbol = symbol;
    this.exchange = exchange;
  }
}

/**
 * Trade Not Found Error
 * Thrown when requested trade doesn't exist
 * HTTP Status: 404 Not Found
 */
class TradeNotFoundError extends AppError {
  constructor(tradeId) {
    super(`Trade not found: ${tradeId}`, HTTP_STATUS.NOT_FOUND, ERROR_CODES.TRADE_NOT_FOUND);
    this.name = 'TradeNotFoundError';
    this.tradeId = tradeId;
  }
}

/**
 * Order Cannot Be Cancelled Error
 * Thrown when trying to cancel an order that's already executed or cancelled
 * HTTP Status: 400 Bad Request
 */
class OrderCannotBeCancelledError extends AppError {
  constructor(orderId, currentStatus) {
    super(`Order ${orderId} cannot be cancelled. Current status: ${currentStatus}`, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.ORDER_CANNOT_BE_CANCELLED);
    this.name = 'OrderCannotBeCancelledError';
    this.orderId = orderId;
    this.currentStatus = currentStatus;
  }
}

/**
 * Price Required Error
 * Thrown when price is not provided for LIMIT orders
 * HTTP Status: 400 Bad Request
 */
class PriceRequiredError extends AppError {
  constructor() {
    super('Price is mandatory for LIMIT orders', HTTP_STATUS.BAD_REQUEST, ERROR_CODES.PRICE_REQUIRED_FOR_LIMIT);
    this.name = 'PriceRequiredError';
  }
}

/**
 * Invalid Order Type Error
 * Thrown when order type is not BUY or SELL
 * HTTP Status: 400 Bad Request
 */
class InvalidOrderTypeError extends AppError {
  constructor(orderType) {
    super(`Invalid order type: ${orderType}. Must be BUY or SELL`, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.INVALID_ORDER_TYPE);
    this.name = 'InvalidOrderTypeError';
    this.orderType = orderType;
  }
}

/**
 * Invalid Order Style Error
 * Thrown when order style is not MARKET or LIMIT
 * HTTP Status: 400 Bad Request
 */
class InvalidOrderStyleError extends AppError {
  constructor(orderStyle) {
    super(`Invalid order style: ${orderStyle}. Must be MARKET or LIMIT`, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.INVALID_ORDER_STYLE);
    this.name = 'InvalidOrderStyleError';
    this.orderStyle = orderStyle;
  }
}

module.exports = {
  AppError,
  ValidationError,
  InsufficientBalanceError,
  InsufficientHoldingsError,
  OrderNotFoundError,
  InstrumentNotFoundError,
  TradeNotFoundError,
  OrderCannotBeCancelledError,
  PriceRequiredError,
  InvalidOrderTypeError,
  InvalidOrderStyleError
};
