/**
 * Portfolio API Tests
 * 
 * Tests for portfolio holdings, balance management, and P&L calculations.
 */

const request = require('supertest');
const app = require('../server');
const { clearAllStorage } = require('../src/models/storage');
const { initializeMockData, INITIAL_CASH_BALANCE } = require('../src/models/mockData');

describe('Portfolio API', () => {
  // Reset storage before each test
  beforeEach(() => {
    clearAllStorage();
    initializeMockData();
  });

  // ============================================
  // GET /api/v1/portfolio - Get Holdings
  // ============================================
  describe('GET /api/v1/portfolio', () => {
    
    test('should return empty holdings initially', async () => {
      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.holdings).toEqual([]);
      expect(response.body.data.count).toBe(0);
    });

    test('should return holdings after BUY order', async () => {
      // Buy some shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.data.holdings.length).toBe(1);
      expect(response.body.data.holdings[0]).toMatchObject({
        symbol: 'RELIANCE',
        quantity: 10
      });
      expect(response.body.data.holdings[0].averagePrice).toBeDefined();
      expect(response.body.data.holdings[0].currentValue).toBeDefined();
    });

    test('should update holdings after multiple BUY orders for same symbol', async () => {
      // First buy
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Second buy
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.data.holdings.length).toBe(1);
      expect(response.body.data.holdings[0].quantity).toBe(15);
    });

    test('should show multiple holdings for different symbols', async () => {
      // Buy RELIANCE
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Buy TCS
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'TCS',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.data.holdings.length).toBe(2);
      expect(response.body.data.count).toBe(2);
    });

    test('should reduce holdings after SELL order', async () => {
      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 20
        });

      // Sell some shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 8
        });

      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.data.holdings[0].quantity).toBe(12);
    });

    test('should remove holding when all shares are sold', async () => {
      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Sell all shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio')
        .expect(200);

      expect(response.body.data.holdings.length).toBe(0);
    });
  });

  // ============================================
  // GET /api/v1/portfolio/balance - Get Balance
  // ============================================
  describe('GET /api/v1/portfolio/balance', () => {
    
    test('should return initial balance', async () => {
      const response = await request(app)
        .get('/api/v1/portfolio/balance')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.availableCash).toBe(INITIAL_CASH_BALANCE);
      expect(response.body.data.userId).toBe('user123');
    });

    test('should deduct balance after BUY order', async () => {
      // Get RELIANCE price (2450.75)
      const instrumentResponse = await request(app)
        .get('/api/v1/instruments/RELIANCE');
      const price = instrumentResponse.body.data.lastTradedPrice;

      // Buy 10 shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/balance')
        .expect(200);

      const expectedBalance = INITIAL_CASH_BALANCE - (10 * price);
      expect(response.body.data.availableCash).toBeCloseTo(expectedBalance, 2);
    });

    test('should add balance after SELL order', async () => {
      // Buy first
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 20
        });

      // Get balance after buy
      const balanceAfterBuy = await request(app)
        .get('/api/v1/portfolio/balance');

      // Sell some
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/balance')
        .expect(200);

      // Balance should increase after selling
      expect(response.body.data.availableCash).toBeGreaterThan(
        balanceAfterBuy.body.data.availableCash
      );
    });
  });

  // ============================================
  // GET /api/v1/portfolio/summary - Portfolio Summary
  // ============================================
  describe('GET /api/v1/portfolio/summary', () => {
    
    test('should return summary with initial values', async () => {
      const response = await request(app)
        .get('/api/v1/portfolio/summary')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        userId: 'user123',
        cashBalance: INITIAL_CASH_BALANCE,
        holdingsCount: 0,
        totalInvestment: 0,
        totalCurrentValue: 0,
        totalPnL: 0,
        pnlPercentage: 0,
        portfolioValue: INITIAL_CASH_BALANCE
      });
    });

    test('should calculate portfolio summary after trades', async () => {
      // Buy some shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'TCS',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const response = await request(app)
        .get('/api/v1/portfolio/summary')
        .expect(200);

      expect(response.body.data.holdingsCount).toBe(2);
      expect(response.body.data.totalInvestment).toBeGreaterThan(0);
      expect(response.body.data.totalCurrentValue).toBeGreaterThan(0);
      // Portfolio value = cash + holdings value
      expect(response.body.data.portfolioValue).toBeCloseTo(INITIAL_CASH_BALANCE, -2);
    });

    test('should calculate P&L correctly', async () => {
      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/summary')
        .expect(200);

      // Since we buy at market price and current price is same, P&L should be ~0
      expect(response.body.data.totalPnL).toBeCloseTo(0, 0);
      expect(response.body.data.pnlPercentage).toBeCloseTo(0, 0);
    });
  });

  // ============================================
  // GET /api/v1/portfolio/holdings/:symbol
  // ============================================
  describe('GET /api/v1/portfolio/holdings/:symbol', () => {
    
    test('should return null for symbol with no holdings', async () => {
      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.holding).toBeNull();
      expect(response.body.data.message).toContain('No holdings found');
    });

    test('should return holding for specific symbol', async () => {
      // Buy some shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 15
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.symbol).toBe('RELIANCE');
      expect(response.body.data.quantity).toBe(15);
    });

    test('should be case-insensitive for symbol', async () => {
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/reliance')
        .expect(200);

      expect(response.body.data.symbol).toBe('RELIANCE');
    });
  });

  // ============================================
  // Average Price Calculation Tests
  // ============================================
  describe('Average Price Calculation', () => {
    
    test('should set average price on first purchase', async () => {
      // Get RELIANCE price
      const instrumentResponse = await request(app)
        .get('/api/v1/instruments/RELIANCE');
      const price = instrumentResponse.body.data.lastTradedPrice;

      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      expect(response.body.data.averagePrice).toBeCloseTo(price, 2);
    });

    test('should calculate weighted average price on multiple purchases', async () => {
      // First purchase at market price
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Second purchase at market price
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      // Both purchases at same price, so average should be same
      expect(response.body.data.quantity).toBe(20);
      expect(response.body.data.averagePrice).toBeDefined();
    });

    test('should maintain average price after partial sell', async () => {
      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 20
        });

      // Get average price before sell
      const beforeSell = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE');
      const avgPriceBeforeSell = beforeSell.body.data.averagePrice;

      // Sell partial
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      // Average price should remain same after sell
      expect(response.body.data.averagePrice).toBeCloseTo(avgPriceBeforeSell, 2);
      expect(response.body.data.quantity).toBe(10);
    });
  });

  // ============================================
  // Current Value Calculation Tests
  // ============================================
  describe('Current Value Calculation', () => {
    
    test('should calculate current value as quantity × lastTradedPrice', async () => {
      // Get RELIANCE price
      const instrumentResponse = await request(app)
        .get('/api/v1/instruments/RELIANCE');
      const price = instrumentResponse.body.data.lastTradedPrice;

      // Buy shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/portfolio/holdings/RELIANCE')
        .expect(200);

      const expectedValue = 10 * price;
      expect(response.body.data.currentValue).toBeCloseTo(expectedValue, 2);
    });
  });

  // ============================================
  // Balance Validation Tests
  // ============================================
  describe('Balance Validation', () => {
    
    test('should prevent purchase when insufficient balance', async () => {
      // Try to buy very expensive quantity
      const response = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'TCS',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 500 // This would cost more than 500,000
        })
        .expect(400);

      expect(response.body.error.code).toBe('INSUFFICIENT_BALANCE');
    });

    test('should allow purchase when sufficient balance', async () => {
      const response = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'COALINDIA', // Lower price stock (~385)
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 100
        })
        .expect(201);

      expect(response.body.success).toBe(true);
    });
  });

  // ============================================
  // Holdings Validation Tests
  // ============================================
  describe('Holdings Validation', () => {
    
    test('should prevent sell when no holdings', async () => {
      const response = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 10
        })
        .expect(400);

      expect(response.body.error.code).toBe('INSUFFICIENT_HOLDINGS');
    });

    test('should prevent sell when insufficient holdings', async () => {
      // Buy some shares
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Try to sell more than owned
      const response = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 20
        })
        .expect(400);

      expect(response.body.error.code).toBe('INSUFFICIENT_HOLDINGS');
    });
  });
});

// ============================================
// Instruments API Tests
// ============================================
describe('Instruments API', () => {
  
  beforeEach(() => {
    clearAllStorage();
    initializeMockData();
  });

  describe('GET /api/v1/instruments', () => {
    
    test('should return all instruments', async () => {
      const response = await request(app)
        .get('/api/v1/instruments')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.instruments.length).toBeGreaterThan(0);
      expect(response.body.data.count).toBeGreaterThan(0);
    });

    test('should filter by exchange', async () => {
      const response = await request(app)
        .get('/api/v1/instruments?exchange=BSE')
        .expect(200);

      response.body.data.instruments.forEach(inst => {
        expect(inst.exchange).toBe('BSE');
      });
    });

    test('should filter by symbol', async () => {
      const response = await request(app)
        .get('/api/v1/instruments?symbol=RELIANCE')
        .expect(200);

      response.body.data.instruments.forEach(inst => {
        expect(inst.symbol).toBe('RELIANCE');
      });
    });
  });

  describe('GET /api/v1/instruments/:symbol', () => {
    
    test('should return instrument by symbol', async () => {
      const response = await request(app)
        .get('/api/v1/instruments/RELIANCE')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.symbol).toBe('RELIANCE');
      expect(response.body.data.lastTradedPrice).toBeDefined();
    });

    test('should return 404 for invalid symbol', async () => {
      const response = await request(app)
        .get('/api/v1/instruments/INVALID')
        .expect(404);

      expect(response.body.error.code).toBe('INSTRUMENT_NOT_FOUND');
    });
  });
});

// ============================================
// Trades API Tests
// ============================================
describe('Trades API', () => {
  
  beforeEach(() => {
    clearAllStorage();
    initializeMockData();
  });

  describe('GET /api/v1/trades', () => {
    
    test('should return empty trades initially', async () => {
      const response = await request(app)
        .get('/api/v1/trades')
        .expect(200);

      expect(response.body.data.trades).toEqual([]);
      expect(response.body.data.count).toBe(0);
    });

    test('should return trades after executed orders', async () => {
      // Execute an order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      const response = await request(app)
        .get('/api/v1/trades')
        .expect(200);

      expect(response.body.data.trades.length).toBe(1);
      expect(response.body.data.trades[0].tradeType).toBe('BUY');
    });

    test('should filter trades by symbol', async () => {
      // Buy RELIANCE
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Buy TCS
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'TCS',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const response = await request(app)
        .get('/api/v1/trades?symbol=RELIANCE')
        .expect(200);

      expect(response.body.data.trades.length).toBe(1);
      expect(response.body.data.trades[0].symbol).toBe('RELIANCE');
    });
  });

  describe('GET /api/v1/trades/stats', () => {
    
    test('should return trade statistics', async () => {
      // Execute buy order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        });

      // Execute sell order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'SELL',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const response = await request(app)
        .get('/api/v1/trades/stats')
        .expect(200);

      expect(response.body.data.totalTrades).toBe(2);
      expect(response.body.data.buyTrades).toBe(1);
      expect(response.body.data.sellTrades).toBe(1);
      expect(response.body.data.totalBuyValue).toBeGreaterThan(0);
      expect(response.body.data.totalSellValue).toBeGreaterThan(0);
    });
  });
});
