/**
 * Instrument Controller
 * 
 * Handles HTTP requests for instrument-related endpoints:
 * - GET /api/v1/instruments - Fetch list of tradable instruments
 */

const instrumentService = require('../services/instrumentService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * @swagger
 * /api/v1/instruments:
 *   get:
 *     summary: Fetch list of tradable instruments
 *     tags: [Instruments]
 *     parameters:
 *       - in: query
 *         name: symbol
 *         schema:
 *           type: string
 *         description: Filter by symbol (e.g., RELIANCE)
 *       - in: query
 *         name: exchange
 *         schema:
 *           type: string
 *           enum: [NSE, BSE]
 *         description: Filter by exchange
 *       - in: query
 *         name: instrumentType
 *         schema:
 *           type: string
 *           enum: [EQUITY]
 *         description: Filter by instrument type
 *     responses:
 *       200:
 *         description: List of instruments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     instruments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Instrument'
 *                     count:
 *                       type: integer
 */
const getInstruments = async (req, res, next) => {
  try {
    const { symbol, exchange, instrumentType } = req.query;
    
    const filters = {};
    if (symbol) filters.symbol = symbol;
    if (exchange) filters.exchange = exchange;
    if (instrumentType) filters.instrumentType = instrumentType;
    
    const instruments = instrumentService.getAllInstruments(filters);
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        instruments,
        count: instruments.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/instruments/{symbol}:
 *   get:
 *     summary: Get instrument by symbol
 *     tags: [Instruments]
 *     parameters:
 *       - in: path
 *         name: symbol
 *         required: true
 *         schema:
 *           type: string
 *         description: Instrument symbol (e.g., RELIANCE)
 *       - in: query
 *         name: exchange
 *         schema:
 *           type: string
 *           enum: [NSE, BSE]
 *         description: Exchange (defaults to NSE)
 *     responses:
 *       200:
 *         description: Instrument details
 *       404:
 *         description: Instrument not found
 */
const getInstrumentBySymbol = async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const { exchange } = req.query;
    
    let instrument;
    if (exchange) {
      instrument = instrumentService.getInstrumentBySymbolAndExchange(symbol, exchange);
    } else {
      instrument = instrumentService.getInstrumentBySymbol(symbol);
    }
    
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: instrument
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInstruments,
  getInstrumentBySymbol
};
