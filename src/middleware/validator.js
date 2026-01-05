/**
 * Request Validation Middleware
 * 
 * Uses express-validator to validate incoming requests.
 * Provides validation rules for all API endpoints.
 */

const { body, param, query, validationResult } = require('express-validator');
const { ValidationError } = require('../utils/errorClasses');
const { ORDER_TYPE, ORDER_STYLE, VALIDATION_RULES } = require('../config/constants');

/**
 * Middleware to check validation results
 * Throws ValidationError if validation fails
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      value: err.value
    }));
    
    const errorMessage = errorDetails.map(e => e.message).join('. ');
    const validationError = new ValidationError(errorMessage, errorDetails);
    
    return next(validationError);
  }
  
  next();
};

/**
 * Validation rules for placing an order
 * POST /api/v1/orders
 */
const validatePlaceOrder = [
  // Symbol validation
  body('symbol')
    .trim()
    .notEmpty()
    .withMessage('Symbol is required')
    .isString()
    .withMessage('Symbol must be a string')
    .isLength({ min: 1, max: 20 })
    .withMessage('Symbol must be between 1 and 20 characters'),
  
  // Exchange validation (optional, defaults to NSE)
  body('exchange')
    .optional()
    .trim()
    .isIn(['NSE', 'BSE', 'nse', 'bse'])
    .withMessage('Exchange must be NSE or BSE'),
  
  // Order type validation
  body('orderType')
    .trim()
    .notEmpty()
    .withMessage('Order type is required')
    .isIn([ORDER_TYPE.BUY, ORDER_TYPE.SELL, 'buy', 'sell'])
    .withMessage('Order type must be BUY or SELL')
    .customSanitizer(value => value.toUpperCase()),
  
  // Order style validation
  body('orderStyle')
    .trim()
    .notEmpty()
    .withMessage('Order style is required')
    .isIn([ORDER_STYLE.MARKET, ORDER_STYLE.LIMIT, 'market', 'limit'])
    .withMessage('Order style must be MARKET or LIMIT')
    .customSanitizer(value => value.toUpperCase()),
  
  // Quantity validation
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: VALIDATION_RULES.MIN_QUANTITY, max: VALIDATION_RULES.MAX_QUANTITY })
    .withMessage(`Quantity must be a positive integer between ${VALIDATION_RULES.MIN_QUANTITY} and ${VALIDATION_RULES.MAX_QUANTITY}`)
    .toInt(),
  
  // Price validation (conditional - required for LIMIT orders)
  body('price')
    .optional()
    .isFloat({ min: VALIDATION_RULES.MIN_PRICE, max: VALIDATION_RULES.MAX_PRICE })
    .withMessage(`Price must be a positive number between ${VALIDATION_RULES.MIN_PRICE} and ${VALIDATION_RULES.MAX_PRICE}`)
    .toFloat(),
  
  // Custom validation: price required for LIMIT orders
  body('price').custom((value, { req }) => {
    const orderStyle = req.body.orderStyle?.toUpperCase();
    if (orderStyle === ORDER_STYLE.LIMIT && (value === undefined || value === null)) {
      throw new Error('Price is mandatory for LIMIT orders');
    }
    return true;
  }),
  
  // Handle validation errors
  handleValidationErrors
];

/**
 * Validation rules for order ID parameter
 */
const validateOrderId = [
  param('orderId')
    .trim()
    .notEmpty()
    .withMessage('Order ID is required')
    .matches(/^ORD-\d+$/)
    .withMessage('Invalid order ID format'),
  
  handleValidationErrors
];

/**
 * Validation rules for trade ID parameter
 */
const validateTradeId = [
  param('tradeId')
    .trim()
    .notEmpty()
    .withMessage('Trade ID is required')
    .matches(/^TRD-\d+$/)
    .withMessage('Invalid trade ID format'),
  
  handleValidationErrors
];

/**
 * Validation rules for symbol parameter
 */
const validateSymbol = [
  param('symbol')
    .trim()
    .notEmpty()
    .withMessage('Symbol is required')
    .isString()
    .withMessage('Symbol must be a string')
    .isLength({ min: 1, max: 20 })
    .withMessage('Symbol must be between 1 and 20 characters'),
  
  handleValidationErrors
];

/**
 * Validation rules for order status query
 */
const validateOrderStatusQuery = [
  query('status')
    .optional()
    .trim()
    .isIn(['NEW', 'PLACED', 'EXECUTED', 'CANCELLED', 'new', 'placed', 'executed', 'cancelled'])
    .withMessage('Status must be one of: NEW, PLACED, EXECUTED, CANCELLED'),
  
  handleValidationErrors
];

/**
 * Validation rules for instrument filters
 */
const validateInstrumentFilters = [
  query('symbol')
    .optional()
    .trim()
    .isString()
    .withMessage('Symbol must be a string'),
  
  query('exchange')
    .optional()
    .trim()
    .isIn(['NSE', 'BSE', 'nse', 'bse'])
    .withMessage('Exchange must be NSE or BSE'),
  
  query('instrumentType')
    .optional()
    .trim()
    .isIn(['EQUITY', 'equity'])
    .withMessage('Instrument type must be EQUITY'),
  
  handleValidationErrors
];

/**
 * Validation rules for trade filters
 */
const validateTradeFilters = [
  query('symbol')
    .optional()
    .trim()
    .isString()
    .withMessage('Symbol must be a string'),
  
  query('tradeType')
    .optional()
    .trim()
    .isIn(['BUY', 'SELL', 'buy', 'sell'])
    .withMessage('Trade type must be BUY or SELL'),
  
  query('fromDate')
    .optional()
    .isISO8601()
    .withMessage('fromDate must be a valid ISO 8601 date'),
  
  query('toDate')
    .optional()
    .isISO8601()
    .withMessage('toDate must be a valid ISO 8601 date'),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validatePlaceOrder,
  validateOrderId,
  validateTradeId,
  validateSymbol,
  validateOrderStatusQuery,
  validateInstrumentFilters,
  validateTradeFilters
};
