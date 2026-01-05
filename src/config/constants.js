/**
 * Constants Configuration Module
 * 
 * Centralized constants for:
 * - Order states and types
 * - HTTP status codes
 * - Error codes
 * - Validation rules
 */

/**
 * Order States
 * Represents the lifecycle of an order
 */
const ORDER_STATUS = {
  NEW: 'NEW',           // Order just created
  PLACED: 'PLACED',     // Order placed in the system
  EXECUTED: 'EXECUTED', // Order fully executed
  CANCELLED: 'CANCELLED' // Order cancelled by user
};

/**
 * Order Types
 * BUY: Purchase shares
 * SELL: Sell shares from holdings
 */
const ORDER_TYPE = {
  BUY: 'BUY',
  SELL: 'SELL'
};

/**
 * Order Styles
 * MARKET: Execute at current market price (lastTradedPrice)
 * LIMIT: Execute only at specified price or better
 */
const ORDER_STYLE = {
  MARKET: 'MARKET',
  LIMIT: 'LIMIT'
};

/**
 * Instrument Types
 */
const INSTRUMENT_TYPE = {
  EQUITY: 'EQUITY'
};

/**
 * Exchanges
 */
const EXCHANGE = {
  NSE: 'NSE',
  BSE: 'BSE'
};

/**
 * HTTP Status Codes
 */
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500
};

/**
 * Error Codes
 * Used for consistent error responses across the API
 */
const ERROR_CODES = {
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_ORDER_TYPE: 'INVALID_ORDER_TYPE',
  INVALID_ORDER_STYLE: 'INVALID_ORDER_STYLE',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  INVALID_PRICE: 'INVALID_PRICE',
  PRICE_REQUIRED_FOR_LIMIT: 'PRICE_REQUIRED_FOR_LIMIT',
  
  // Resource errors
  INSTRUMENT_NOT_FOUND: 'INSTRUMENT_NOT_FOUND',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  TRADE_NOT_FOUND: 'TRADE_NOT_FOUND',
  
  // Business logic errors
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  INSUFFICIENT_HOLDINGS: 'INSUFFICIENT_HOLDINGS',
  ORDER_CANNOT_BE_CANCELLED: 'ORDER_CANNOT_BE_CANCELLED',
  ORDER_ALREADY_EXECUTED: 'ORDER_ALREADY_EXECUTED',
  ORDER_ALREADY_CANCELLED: 'ORDER_ALREADY_CANCELLED',
  
  // System errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND'
};

/**
 * Success Messages
 */
const SUCCESS_MESSAGES = {
  ORDER_PLACED: 'Order placed successfully',
  ORDER_CANCELLED: 'Order cancelled successfully',
  ORDER_EXECUTED: 'Order executed successfully'
};

/**
 * Validation Rules
 */
const VALIDATION_RULES = {
  MIN_QUANTITY: 1,
  MIN_PRICE: 0.01,
  MAX_QUANTITY: 100000,
  MAX_PRICE: 1000000
};

module.exports = {
  ORDER_STATUS,
  ORDER_TYPE,
  ORDER_STYLE,
  INSTRUMENT_TYPE,
  EXCHANGE,
  HTTP_STATUS,
  ERROR_CODES,
  SUCCESS_MESSAGES,
  VALIDATION_RULES
};
