/**
 * Mock Data Initialization Module
 * 
 * This module initializes the in-memory storage with mock data:
 * - 15-20 tradable instruments from NSE/BSE
 * - Initial user balance of ₹500,000
 * - Empty portfolio for the mock user
 */

const { instruments, userBalance, portfolio } = require('./storage');

/**
 * Mock instruments data
 * Includes major Indian stocks across different sectors
 * Prices range from ₹500 to ₹3500 as specified
 */
const mockInstruments = [
  {
    symbol: 'RELIANCE',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 2450.75
  },
  {
    symbol: 'TCS',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 3425.50
  },
  {
    symbol: 'INFY',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1456.25
  },
  {
    symbol: 'HDFCBANK',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1678.90
  },
  {
    symbol: 'ICICIBANK',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1045.60
  },
  {
    symbol: 'SBIN',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 625.30
  },
  {
    symbol: 'WIPRO',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 512.45
  },
  {
    symbol: 'LT',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 2890.15
  },
  {
    symbol: 'BAJAJFINSV',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1567.80
  },
  {
    symbol: 'MARUTI',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 3150.25
  },
  {
    symbol: 'ASIANPAINT',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 2845.60
  },
  {
    symbol: 'AXISBANK',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1125.75
  },
  {
    symbol: 'BHARTIARTL',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 945.20
  },
  {
    symbol: 'BRITANNIA',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 4850.90
  },
  {
    symbol: 'COALINDIA',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 385.45
  },
  {
    symbol: 'RELIANCE',
    exchange: 'BSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 2448.50
  },
  {
    symbol: 'TCS',
    exchange: 'BSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 3422.75
  },
  {
    symbol: 'HDFCBANK',
    exchange: 'BSE',
    instrumentType: 'EQUITY',
    lastTradedPrice: 1676.40
  }
];

/**
 * Default mock user ID
 */
const MOCK_USER_ID = process.env.MOCK_USER_ID || 'user123';

/**
 * Initial cash balance for mock user (₹500,000)
 */
const INITIAL_CASH_BALANCE = parseFloat(process.env.INITIAL_CASH_BALANCE) || 500000;

/**
 * Initialize mock instruments in storage
 * Uses composite key: `${symbol}_${exchange}` to support same symbol on different exchanges
 */
const initializeInstruments = () => {
  mockInstruments.forEach(instrument => {
    const key = `${instrument.symbol}_${instrument.exchange}`;
    instruments.set(key, {
      ...instrument,
      createdAt: new Date().toISOString()
    });
  });
};

/**
 * Initialize mock user balance
 * Sets up initial cash balance of ₹500,000
 */
const initializeUserBalance = () => {
  userBalance.set(MOCK_USER_ID, {
    userId: MOCK_USER_ID,
    availableCash: INITIAL_CASH_BALANCE,
    blockedCash: 0,
    totalCash: INITIAL_CASH_BALANCE,
    updatedAt: new Date().toISOString()
  });
};

/**
 * Initialize empty portfolio for mock user
 * Portfolio will be populated as trades are executed
 */
const initializePortfolio = () => {
  // Portfolio starts empty - holdings added when BUY orders execute
  // This function is a placeholder for any initial portfolio setup if needed
};

/**
 * Main initialization function
 * Call this on server startup to populate in-memory storage
 */
const initializeMockData = () => {
  initializeInstruments();
  initializeUserBalance();
  initializePortfolio();
  
  return {
    instrumentCount: instruments.size,
    userInitialized: userBalance.has(MOCK_USER_ID),
    initialBalance: INITIAL_CASH_BALANCE
  };
};

module.exports = {
  initializeMockData,
  mockInstruments,
  MOCK_USER_ID,
  INITIAL_CASH_BALANCE
};
