/**
 * Order API Tests
 * 
 * Tests for order placement, execution, status, and cancellation.
 */

const request = require('supertest');
const app = require('../server');
const { clearAllStorage } = require('../src/models/storage');
const { initializeMockData } = require('../src/models/mockData');
const { ORDER_STATUS, ORDER_TYPE, ORDER_STYLE } = require('../src/config/constants');

describe('Order API', () => {
  // Reset storage before each test
  beforeEach(() => {
    clearAllStorage();
    initializeMockData();
  });

  // ============================================
  // POST /api/v1/orders - Place Order Tests
  // ============================================
  describe('POST /api/v1/orders', () => {
    
    describe('MARKET Orders', () => {
      
      test('should place a MARKET BUY order and execute immediately', async () => {
        const orderData = {
          symbol: 'RELIANCE',
          exchange: 'NSE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 10
        };

        const response = await request(app)
          .post('/api/v1/orders')
          .send(orderData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.order).toMatchObject({
          symbol: 'RELIANCE',
          exchange: 'NSE',
          orderType: ORDER_TYPE.BUY,
          orderStyle: ORDER_STYLE.MARKET,
          quantity: 10,
          status: ORDER_STATUS.EXECUTED
        });
        expect(response.body.data.order.orderId).toMatch(/^ORD-\d+$/);
        expect(response.body.data.order.executionPrice).toBeDefined();
      });

      test('should place a MARKET SELL order after having holdings', async () => {
        // First buy some shares
        await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 20
          });

        // Then sell
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'SELL',
            orderStyle: 'MARKET',
            quantity: 10
          })
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.order.status).toBe(ORDER_STATUS.EXECUTED);
        expect(response.body.data.order.orderType).toBe(ORDER_TYPE.SELL);
      });

      test('should default exchange to NSE when not provided', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 5
          })
          .expect(201);

        expect(response.body.data.order.exchange).toBe('NSE');
      });
    });

    describe('LIMIT Orders', () => {
      
      test('should place a LIMIT BUY order and execute when price condition met', async () => {
        // RELIANCE lastTradedPrice is 2450.75
        // Setting limit price higher should execute immediately
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'LIMIT',
            quantity: 5,
            price: 2500 // Higher than LTP, should execute
          })
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.order.status).toBe(ORDER_STATUS.EXECUTED);
        expect(response.body.data.order.limitPrice).toBe(2500);
      });

      test('should place a LIMIT BUY order and NOT execute when price condition not met', async () => {
        // RELIANCE lastTradedPrice is 2450.75
        // Setting limit price lower should NOT execute
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'LIMIT',
            quantity: 5,
            price: 2400 // Lower than LTP, should NOT execute
          })
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.order.status).toBe(ORDER_STATUS.PLACED);
      });

      test('should place a LIMIT SELL order and execute when price condition met', async () => {
        // First buy some shares
        await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 10
          });

        // RELIANCE lastTradedPrice is 2450.75
        // Setting limit price lower should execute
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'SELL',
            orderStyle: 'LIMIT',
            quantity: 5,
            price: 2400 // Lower than LTP, should execute
          })
          .expect(201);

        expect(response.body.data.order.status).toBe(ORDER_STATUS.EXECUTED);
      });

      test('should place a LIMIT SELL order and NOT execute when price condition not met', async () => {
        // First buy some shares
        await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 10
          });

        // Setting limit price higher than LTP should NOT execute
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'SELL',
            orderStyle: 'LIMIT',
            quantity: 5,
            price: 2600 // Higher than LTP, should NOT execute
          })
          .expect(201);

        expect(response.body.data.order.status).toBe(ORDER_STATUS.PLACED);
      });
    });

    describe('Validation Errors', () => {
      
      test('should reject order with missing symbol', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 10
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      test('should reject order with invalid orderType', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'INVALID',
            orderStyle: 'MARKET',
            quantity: 10
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      test('should reject order with invalid orderStyle', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'INVALID',
            quantity: 10
          })
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      test('should reject order with zero quantity', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 0
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      test('should reject order with negative quantity', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: -5
          })
          .expect(400);

        expect(response.body.success).toBe(false);
      });

      test('should reject LIMIT order without price', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'LIMIT',
            quantity: 10
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('Price is mandatory for LIMIT orders');
      });

      test('should reject order for non-existent instrument', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'INVALID_SYMBOL',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 10
          })
          .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('INSTRUMENT_NOT_FOUND');
      });
    });

    describe('Business Logic Errors', () => {
      
      test('should reject BUY order when insufficient balance', async () => {
        // Try to buy more than balance allows
        // Initial balance is 500,000. TCS price is ~3425.50
        // Trying to buy 200 shares = 685,100 > 500,000
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'TCS',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 200
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('INSUFFICIENT_BALANCE');
      });

      test('should reject SELL order when insufficient holdings', async () => {
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'SELL',
            orderStyle: 'MARKET',
            quantity: 10
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('INSUFFICIENT_HOLDINGS');
      });

      test('should reject SELL order when trying to sell more than holdings', async () => {
        // First buy some shares
        await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'BUY',
            orderStyle: 'MARKET',
            quantity: 10
          });

        // Try to sell more than we have
        const response = await request(app)
          .post('/api/v1/orders')
          .send({
            symbol: 'RELIANCE',
            orderType: 'SELL',
            orderStyle: 'MARKET',
            quantity: 20
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('INSUFFICIENT_HOLDINGS');
      });
    });
  });

  // ============================================
  // GET /api/v1/orders - Get Orders Tests
  // ============================================
  describe('GET /api/v1/orders', () => {
    
    test('should return empty array when no orders', async () => {
      const response = await request(app)
        .get('/api/v1/orders')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.orders).toEqual([]);
      expect(response.body.data.count).toBe(0);
    });

    test('should return all orders', async () => {
      // Place two orders
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'TCS',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 3
        });

      const response = await request(app)
        .get('/api/v1/orders')
        .expect(200);

      expect(response.body.data.orders.length).toBe(2);
      expect(response.body.data.count).toBe(2);
    });

    test('should filter orders by status', async () => {
      // Place an executed order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      // Place a non-executed LIMIT order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'LIMIT',
          quantity: 5,
          price: 2000 // Won't execute as LTP is higher
        });

      const response = await request(app)
        .get('/api/v1/orders?status=EXECUTED')
        .expect(200);

      expect(response.body.data.orders.length).toBe(1);
      expect(response.body.data.orders[0].status).toBe(ORDER_STATUS.EXECUTED);
    });
  });

  // ============================================
  // GET /api/v1/orders/:orderId - Get Order By ID
  // ============================================
  describe('GET /api/v1/orders/:orderId', () => {
    
    test('should return order by ID', async () => {
      const createResponse = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const orderId = createResponse.body.data.order.orderId;

      const response = await request(app)
        .get(`/api/v1/orders/${orderId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.orderId).toBe(orderId);
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/v1/orders/ORD-99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('ORDER_NOT_FOUND');
    });
  });

  // ============================================
  // PUT /api/v1/orders/:orderId/cancel - Cancel Order
  // ============================================
  describe('PUT /api/v1/orders/:orderId/cancel', () => {
    
    test('should cancel a PLACED order', async () => {
      // Create a LIMIT order that won't execute
      const createResponse = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'LIMIT',
          quantity: 5,
          price: 2000 // Won't execute
        });

      const orderId = createResponse.body.data.order.orderId;
      expect(createResponse.body.data.order.status).toBe(ORDER_STATUS.PLACED);

      const response = await request(app)
        .put(`/api/v1/orders/${orderId}/cancel`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.order.status).toBe(ORDER_STATUS.CANCELLED);
      expect(response.body.data.order.cancelledAt).toBeDefined();
    });

    test('should not cancel an EXECUTED order', async () => {
      // Create a MARKET order that executes immediately
      const createResponse = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      const orderId = createResponse.body.data.order.orderId;
      expect(createResponse.body.data.order.status).toBe(ORDER_STATUS.EXECUTED);

      const response = await request(app)
        .put(`/api/v1/orders/${orderId}/cancel`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('ORDER_CANNOT_BE_CANCELLED');
    });

    test('should not cancel an already CANCELLED order', async () => {
      // Create and cancel an order
      const createResponse = await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'LIMIT',
          quantity: 5,
          price: 2000
        });

      const orderId = createResponse.body.data.order.orderId;

      // Cancel first time
      await request(app)
        .put(`/api/v1/orders/${orderId}/cancel`)
        .expect(200);

      // Try to cancel again
      const response = await request(app)
        .put(`/api/v1/orders/${orderId}/cancel`)
        .expect(400);

      expect(response.body.error.code).toBe('ORDER_CANNOT_BE_CANCELLED');
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .put('/api/v1/orders/ORD-99999/cancel')
        .expect(404);

      expect(response.body.error.code).toBe('ORDER_NOT_FOUND');
    });
  });

  // ============================================
  // GET /api/v1/orders/stats - Order Statistics
  // ============================================
  describe('GET /api/v1/orders/stats', () => {
    
    test('should return order statistics', async () => {
      // Create executed order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'MARKET',
          quantity: 5
        });

      // Create placed order
      await request(app)
        .post('/api/v1/orders')
        .send({
          symbol: 'RELIANCE',
          orderType: 'BUY',
          orderStyle: 'LIMIT',
          quantity: 5,
          price: 2000
        });

      const response = await request(app)
        .get('/api/v1/orders/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.executed).toBe(1);
      expect(response.body.data.placed).toBe(1);
    });
  });
});

// ============================================
// Trade Creation Tests (via Order Execution)
// ============================================
describe('Trade Creation via Order Execution', () => {
  
  beforeEach(() => {
    clearAllStorage();
    initializeMockData();
  });

  test('should create trade when order is executed', async () => {
    // Place and execute an order
    await request(app)
      .post('/api/v1/orders')
      .send({
        symbol: 'RELIANCE',
        orderType: 'BUY',
        orderStyle: 'MARKET',
        quantity: 10
      });

    // Check trades
    const response = await request(app)
      .get('/api/v1/trades')
      .expect(200);

    expect(response.body.data.trades.length).toBe(1);
    expect(response.body.data.trades[0]).toMatchObject({
      symbol: 'RELIANCE',
      tradeType: 'BUY',
      quantity: 10
    });
    expect(response.body.data.trades[0].tradeId).toMatch(/^TRD-\d+$/);
  });

  test('should not create trade for non-executed orders', async () => {
    // Place a LIMIT order that won't execute
    await request(app)
      .post('/api/v1/orders')
      .send({
        symbol: 'RELIANCE',
        orderType: 'BUY',
        orderStyle: 'LIMIT',
        quantity: 5,
        price: 2000
      });

    const response = await request(app)
      .get('/api/v1/trades')
      .expect(200);

    expect(response.body.data.trades.length).toBe(0);
  });
});
