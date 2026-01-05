/**
 * Instrument Service Module
 * 
 * Handles all business logic related to tradable instruments:
 * - Fetching list of instruments
 * - Getting instrument by symbol/exchange
 * - Validating instrument existence
 */

const { instruments } = require('../models/storage');
const { InstrumentNotFoundError } = require('../utils/errorClasses');

/**
 * Get all available instruments
 * @param {Object} filters - Optional filters { symbol, exchange, instrumentType }
 * @returns {Array} Array of instrument objects
 */
const getAllInstruments = (filters = {}) => {
  let instrumentList = Array.from(instruments.values());
  
  // Apply filters if provided
  if (filters.symbol) {
    instrumentList = instrumentList.filter(
      inst => inst.symbol.toUpperCase() === filters.symbol.toUpperCase()
    );
  }
  
  if (filters.exchange) {
    instrumentList = instrumentList.filter(
      inst => inst.exchange.toUpperCase() === filters.exchange.toUpperCase()
    );
  }
  
  if (filters.instrumentType) {
    instrumentList = instrumentList.filter(
      inst => inst.instrumentType.toUpperCase() === filters.instrumentType.toUpperCase()
    );
  }
  
  return instrumentList;
};

/**
 * Get a specific instrument by symbol and exchange
 * @param {string} symbol - Instrument symbol (e.g., "RELIANCE")
 * @param {string} exchange - Exchange (e.g., "NSE")
 * @returns {Object} Instrument object
 * @throws {InstrumentNotFoundError} If instrument not found
 */
const getInstrumentBySymbolAndExchange = (symbol, exchange) => {
  const key = `${symbol.toUpperCase()}_${exchange.toUpperCase()}`;
  const instrument = instruments.get(key);
  
  if (!instrument) {
    throw new InstrumentNotFoundError(symbol, exchange);
  }
  
  return instrument;
};

/**
 * Get instrument by symbol only (returns first match, prefers NSE)
 * @param {string} symbol - Instrument symbol
 * @returns {Object} Instrument object
 * @throws {InstrumentNotFoundError} If instrument not found
 */
const getInstrumentBySymbol = (symbol) => {
  const upperSymbol = symbol.toUpperCase();
  
  // First try NSE
  const nseKey = `${upperSymbol}_NSE`;
  if (instruments.has(nseKey)) {
    return instruments.get(nseKey);
  }
  
  // Then try BSE
  const bseKey = `${upperSymbol}_BSE`;
  if (instruments.has(bseKey)) {
    return instruments.get(bseKey);
  }
  
  // Search all instruments
  for (const [key, instrument] of instruments) {
    if (instrument.symbol.toUpperCase() === upperSymbol) {
      return instrument;
    }
  }
  
  throw new InstrumentNotFoundError(symbol);
};

/**
 * Check if an instrument exists
 * @param {string} symbol - Instrument symbol
 * @param {string} exchange - Exchange (optional)
 * @returns {boolean} True if exists
 */
const instrumentExists = (symbol, exchange = null) => {
  try {
    if (exchange) {
      getInstrumentBySymbolAndExchange(symbol, exchange);
    } else {
      getInstrumentBySymbol(symbol);
    }
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Get the last traded price for an instrument
 * @param {string} symbol - Instrument symbol
 * @param {string} exchange - Exchange (optional)
 * @returns {number} Last traded price
 * @throws {InstrumentNotFoundError} If instrument not found
 */
const getLastTradedPrice = (symbol, exchange = null) => {
  const instrument = exchange 
    ? getInstrumentBySymbolAndExchange(symbol, exchange)
    : getInstrumentBySymbol(symbol);
  
  return instrument.lastTradedPrice;
};

/**
 * Get count of available instruments
 * @returns {number} Total number of instruments
 */
const getInstrumentCount = () => {
  return instruments.size;
};

module.exports = {
  getAllInstruments,
  getInstrumentBySymbolAndExchange,
  getInstrumentBySymbol,
  instrumentExists,
  getLastTradedPrice,
  getInstrumentCount
};
