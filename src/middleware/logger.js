/**
 * Logger Configuration Module
 * 
 * Sets up Winston logger for application logging and
 * provides a stream for Morgan HTTP request logging.
 * 
 * Log Levels:
 * - error: Error messages
 * - warn: Warning messages
 * - info: Informational messages
 * - http: HTTP request logs
 * - debug: Debug messages
 */

const winston = require('winston');
const path = require('path');

/**
 * Define log format
 */
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let logMessage = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    // Add metadata if present
    if (Object.keys(meta).length > 0) {
      logMessage += ` ${JSON.stringify(meta)}`;
    }
    
    return logMessage;
  })
);

/**
 * Define log format for console (with colors)
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let logMessage = `${timestamp} [${level}]: ${message}`;
    
    if (Object.keys(meta).length > 0 && meta.stack === undefined) {
      logMessage += ` ${JSON.stringify(meta)}`;
    }
    
    return logMessage;
  })
);

/**
 * Determine log level based on environment
 */
const getLogLevel = () => {
  const env = process.env.NODE_ENV || 'development';
  const levels = {
    production: 'warn',
    development: 'debug',
    test: 'error'
  };
  return process.env.LOG_LEVEL || levels[env] || 'info';
};

/**
 * Create Winston logger instance
 */
const logger = winston.createLogger({
  level: getLogLevel(),
  format: logFormat,
  defaultMeta: { service: 'trading-sdk' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: consoleFormat
    })
  ],
  // Don't exit on handled exceptions
  exitOnError: false
});

// Add file transports in non-test environments
if (process.env.NODE_ENV !== 'test') {
  // Error log file
  logger.add(new winston.transports.File({
    filename: path.join('logs', 'error.log'),
    level: 'error',
    maxsize: 5242880, // 5MB
    maxFiles: 5
  }));

  // Combined log file
  logger.add(new winston.transports.File({
    filename: path.join('logs', 'combined.log'),
    maxsize: 5242880, // 5MB
    maxFiles: 5
  }));
}

/**
 * Stream object for Morgan integration
 * Writes HTTP request logs at 'http' level
 */
const stream = {
  write: (message) => {
    // Remove newline character from Morgan output
    logger.http(message.trim());
  }
};

/**
 * Log order events helper
 * @param {string} event - Event type (placed, executed, cancelled)
 * @param {Object} order - Order object
 */
const logOrderEvent = (event, order) => {
  logger.info(`Order ${event}`, {
    orderId: order.orderId,
    userId: order.userId,
    symbol: order.symbol,
    orderType: order.orderType,
    orderStyle: order.orderStyle,
    quantity: order.quantity,
    price: order.price,
    status: order.status
  });
};

/**
 * Log trade events helper
 * @param {Object} trade - Trade object
 */
const logTradeEvent = (trade) => {
  logger.info('Trade executed', {
    tradeId: trade.tradeId,
    orderId: trade.orderId,
    userId: trade.userId,
    symbol: trade.symbol,
    tradeType: trade.tradeType,
    quantity: trade.quantity,
    price: trade.price,
    tradeValue: trade.tradeValue
  });
};

module.exports = {
  logger,
  stream,
  logOrderEvent,
  logTradeEvent
};
