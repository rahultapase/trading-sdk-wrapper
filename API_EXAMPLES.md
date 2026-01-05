# API Examples

This document contains sample requests and responses for all API endpoints in the Trading SDK.

## Table of Contents

- [Instruments API](#instruments-api)
- [Orders API](#orders-api)
- [Trades API](#trades-api)
- [Portfolio API](#portfolio-api)

---

## Instruments API

### GET /api/v1/instruments

Fetch list of all tradable instruments.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/instruments
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "instruments": [
      {
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "instrumentType": "EQUITY",
        "lastTradedPrice": 2450.75,
        "createdAt": "2026-01-05T10:00:00.000Z"
      },
      {
        "symbol": "TCS",
        "exchange": "NSE",
        "instrumentType": "EQUITY",
        "lastTradedPrice": 3425.50,
        "createdAt": "2026-01-05T10:00:00.000Z"
      },
      {
        "symbol": "INFY",
        "exchange": "NSE",
        "instrumentType": "EQUITY",
        "lastTradedPrice": 1456.25,
        "createdAt": "2026-01-05T10:00:00.000Z"
      }
    ],
    "count": 18
  }
}
```

### GET /api/v1/instruments?exchange=NSE

Filter instruments by exchange.

**Request:**
```bash
curl -X GET "http://localhost:3000/api/v1/instruments?exchange=NSE"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "instruments": [
      {
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "instrumentType": "EQUITY",
        "lastTradedPrice": 2450.75,
        "createdAt": "2026-01-05T10:00:00.000Z"
      }
    ],
    "count": 15
  }
}
```

### GET /api/v1/instruments/:symbol

Get instrument by symbol.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/instruments/RELIANCE
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "instrumentType": "EQUITY",
    "lastTradedPrice": 2450.75,
    "createdAt": "2026-01-05T10:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```bash
curl -X GET http://localhost:3000/api/v1/instruments/INVALID
```

```json
{
  "success": false,
  "error": {
    "code": "INSTRUMENT_NOT_FOUND",
    "message": "Instrument not found: INVALID"
  }
}
```

---

## Orders API

### POST /api/v1/orders

Place a new order.

#### Example 1: MARKET BUY Order

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "orderType": "BUY",
    "orderStyle": "MARKET",
    "quantity": 10
  }'
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "message": "Order placed successfully",
    "order": {
      "orderId": "ORD-1001",
      "userId": "user123",
      "symbol": "RELIANCE",
      "exchange": "NSE",
      "orderType": "BUY",
      "orderStyle": "MARKET",
      "quantity": 10,
      "price": 2450.75,
      "limitPrice": null,
      "status": "EXECUTED",
      "createdAt": "2026-01-05T10:30:00.000Z",
      "updatedAt": "2026-01-05T10:30:00.000Z",
      "executionPrice": 2450.75,
      "executedAt": "2026-01-05T10:30:00.000Z"
    }
  }
}
```

#### Example 2: LIMIT BUY Order

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "TCS",
    "exchange": "NSE",
    "orderType": "BUY",
    "orderStyle": "LIMIT",
    "quantity": 5,
    "price": 3500
  }'
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "message": "Order placed successfully",
    "order": {
      "orderId": "ORD-1002",
      "userId": "user123",
      "symbol": "TCS",
      "exchange": "NSE",
      "orderType": "BUY",
      "orderStyle": "LIMIT",
      "quantity": 5,
      "price": 3500,
      "limitPrice": 3500,
      "status": "EXECUTED",
      "createdAt": "2026-01-05T10:31:00.000Z",
      "updatedAt": "2026-01-05T10:31:00.000Z",
      "executionPrice": 3425.50,
      "executedAt": "2026-01-05T10:31:00.000Z"
    }
  }
}
```

#### Example 3: LIMIT SELL Order (Not Executed)

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "orderType": "SELL",
    "orderStyle": "LIMIT",
    "quantity": 5,
    "price": 2600
  }'
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "message": "Order placed successfully",
    "order": {
      "orderId": "ORD-1003",
      "userId": "user123",
      "symbol": "RELIANCE",
      "exchange": "NSE",
      "orderType": "SELL",
      "orderStyle": "LIMIT",
      "quantity": 5,
      "price": 2600,
      "limitPrice": 2600,
      "status": "PLACED",
      "createdAt": "2026-01-05T10:32:00.000Z",
      "updatedAt": "2026-01-05T10:32:00.000Z"
    }
  }
}
```

#### Error: Insufficient Balance

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "TCS",
    "orderType": "BUY",
    "orderStyle": "MARKET",
    "quantity": 1000
  }'
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Insufficient balance. Required: ₹3425500.00, Available: ₹475492.50"
  }
}
```

#### Error: Insufficient Holdings

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "WIPRO",
    "orderType": "SELL",
    "orderStyle": "MARKET",
    "quantity": 100
  }'
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_HOLDINGS",
    "message": "Insufficient holdings for WIPRO. Required: 100, Available: 0"
  }
}
```

#### Error: Price Required for LIMIT Order

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "RELIANCE",
    "orderType": "BUY",
    "orderStyle": "LIMIT",
    "quantity": 10
  }'
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Price is mandatory for LIMIT orders"
  }
}
```

#### Error: Invalid Quantity

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "RELIANCE",
    "orderType": "BUY",
    "orderStyle": "MARKET",
    "quantity": -5
  }'
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Quantity must be a positive integer between 1 and 100000",
    "details": [
      {
        "field": "quantity",
        "message": "Quantity must be a positive integer between 1 and 100000",
        "value": -5
      }
    ]
  }
}
```

### GET /api/v1/orders

Get all orders for the user.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/orders
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "orderId": "ORD-1001",
        "userId": "user123",
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "orderType": "BUY",
        "orderStyle": "MARKET",
        "quantity": 10,
        "price": 2450.75,
        "status": "EXECUTED",
        "createdAt": "2026-01-05T10:30:00.000Z",
        "updatedAt": "2026-01-05T10:30:00.000Z"
      }
    ],
    "count": 1
  }
}
```

### GET /api/v1/orders?status=EXECUTED

Filter orders by status.

**Request:**
```bash
curl -X GET "http://localhost:3000/api/v1/orders?status=EXECUTED"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "orderId": "ORD-1001",
        "userId": "user123",
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "orderType": "BUY",
        "orderStyle": "MARKET",
        "quantity": 10,
        "price": 2450.75,
        "status": "EXECUTED",
        "createdAt": "2026-01-05T10:30:00.000Z"
      }
    ],
    "count": 1
  }
}
```

### GET /api/v1/orders/:orderId

Get order by ID.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/orders/ORD-1001
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "orderId": "ORD-1001",
    "userId": "user123",
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "orderType": "BUY",
    "orderStyle": "MARKET",
    "quantity": 10,
    "price": 2450.75,
    "limitPrice": null,
    "status": "EXECUTED",
    "createdAt": "2026-01-05T10:30:00.000Z",
    "updatedAt": "2026-01-05T10:30:00.000Z",
    "executionPrice": 2450.75,
    "executedAt": "2026-01-05T10:30:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Order not found: ORD-9999"
  }
}
```

### PUT /api/v1/orders/:orderId/cancel

Cancel an order.

**Request:**
```bash
curl -X PUT http://localhost:3000/api/v1/orders/ORD-1003/cancel
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Order cancelled successfully",
    "order": {
      "orderId": "ORD-1003",
      "userId": "user123",
      "symbol": "RELIANCE",
      "exchange": "NSE",
      "orderType": "SELL",
      "orderStyle": "LIMIT",
      "quantity": 5,
      "price": 2600,
      "status": "CANCELLED",
      "cancelledAt": "2026-01-05T10:35:00.000Z",
      "updatedAt": "2026-01-05T10:35:00.000Z"
    }
  }
}
```

**Error: Cannot Cancel Executed Order:**
```json
{
  "success": false,
  "error": {
    "code": "ORDER_CANNOT_BE_CANCELLED",
    "message": "Order ORD-1001 cannot be cancelled. Current status: EXECUTED"
  }
}
```

### GET /api/v1/orders/stats

Get order statistics.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/orders/stats
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "total": 3,
    "new": 0,
    "placed": 1,
    "executed": 2,
    "cancelled": 0
  }
}
```

---

## Trades API

### GET /api/v1/trades

Fetch all executed trades.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/trades
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "trades": [
      {
        "tradeId": "TRD-5001",
        "orderId": "ORD-1001",
        "userId": "user123",
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "tradeType": "BUY",
        "quantity": 10,
        "price": 2450.75,
        "tradeValue": 24507.50,
        "executedAt": "2026-01-05T10:30:00.000Z"
      },
      {
        "tradeId": "TRD-5002",
        "orderId": "ORD-1002",
        "userId": "user123",
        "symbol": "TCS",
        "exchange": "NSE",
        "tradeType": "BUY",
        "quantity": 5,
        "price": 3425.50,
        "tradeValue": 17127.50,
        "executedAt": "2026-01-05T10:31:00.000Z"
      }
    ],
    "count": 2
  }
}
```

### GET /api/v1/trades?symbol=RELIANCE&tradeType=BUY

Filter trades.

**Request:**
```bash
curl -X GET "http://localhost:3000/api/v1/trades?symbol=RELIANCE&tradeType=BUY"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "trades": [
      {
        "tradeId": "TRD-5001",
        "orderId": "ORD-1001",
        "userId": "user123",
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "tradeType": "BUY",
        "quantity": 10,
        "price": 2450.75,
        "tradeValue": 24507.50,
        "executedAt": "2026-01-05T10:30:00.000Z"
      }
    ],
    "count": 1
  }
}
```

### GET /api/v1/trades/:tradeId

Get trade by ID.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/trades/TRD-5001
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "tradeId": "TRD-5001",
    "orderId": "ORD-1001",
    "userId": "user123",
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "tradeType": "BUY",
    "quantity": 10,
    "price": 2450.75,
    "tradeValue": 24507.50,
    "executedAt": "2026-01-05T10:30:00.000Z"
  }
}
```

### GET /api/v1/trades/stats

Get trade statistics.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/trades/stats
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalTrades": 2,
    "buyTrades": 2,
    "sellTrades": 0,
    "totalBuyValue": 41635.00,
    "totalSellValue": 0,
    "netTradeValue": -41635.00
  }
}
```

### GET /api/v1/trades/order/:orderId

Get trades for a specific order.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/trades/order/ORD-1001
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "trades": [
      {
        "tradeId": "TRD-5001",
        "orderId": "ORD-1001",
        "userId": "user123",
        "symbol": "RELIANCE",
        "exchange": "NSE",
        "tradeType": "BUY",
        "quantity": 10,
        "price": 2450.75,
        "tradeValue": 24507.50,
        "executedAt": "2026-01-05T10:30:00.000Z"
      }
    ],
    "count": 1
  }
}
```

---

## Portfolio API

### GET /api/v1/portfolio

Fetch current portfolio holdings.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/portfolio
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "holdings": [
      {
        "userId": "user123",
        "symbol": "RELIANCE",
        "quantity": 10,
        "averagePrice": 2450.75,
        "currentValue": 24507.50,
        "lastTradedPrice": 2450.75,
        "createdAt": "2026-01-05T10:30:00.000Z",
        "updatedAt": "2026-01-05T10:30:00.000Z"
      },
      {
        "userId": "user123",
        "symbol": "TCS",
        "quantity": 5,
        "averagePrice": 3425.50,
        "currentValue": 17127.50,
        "lastTradedPrice": 3425.50,
        "createdAt": "2026-01-05T10:31:00.000Z",
        "updatedAt": "2026-01-05T10:31:00.000Z"
      }
    ],
    "count": 2
  }
}
```

### GET /api/v1/portfolio/summary

Get portfolio summary with total value and P&L.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/portfolio/summary
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userId": "user123",
    "cashBalance": 458365.00,
    "holdingsCount": 2,
    "totalInvestment": 41635.00,
    "totalCurrentValue": 41635.00,
    "totalPnL": 0.00,
    "pnlPercentage": 0.00,
    "portfolioValue": 500000.00,
    "updatedAt": "2026-01-05T10:35:00.000Z"
  }
}
```

### GET /api/v1/portfolio/balance

Get cash balance.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/portfolio/balance
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userId": "user123",
    "availableCash": 458365.00,
    "blockedCash": 0,
    "totalCash": 458365.00,
    "updatedAt": "2026-01-05T10:35:00.000Z"
  }
}
```

### GET /api/v1/portfolio/holdings/:symbol

Get holding for a specific symbol.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/portfolio/holdings/RELIANCE
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userId": "user123",
    "symbol": "RELIANCE",
    "quantity": 10,
    "averagePrice": 2450.75,
    "currentValue": 24507.50,
    "lastTradedPrice": 2450.75,
    "createdAt": "2026-01-05T10:30:00.000Z",
    "updatedAt": "2026-01-05T10:30:00.000Z"
  }
}
```

**Response for No Holdings:**
```bash
curl -X GET http://localhost:3000/api/v1/portfolio/holdings/WIPRO
```

```json
{
  "success": true,
  "data": {
    "message": "No holdings found for WIPRO",
    "holding": null
  }
}
```

---

## Health Check

### GET /health

**Request:**
```bash
curl -X GET http://localhost:3000/health
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-01-05T10:00:00.000Z",
    "environment": "development"
  }
}
```

---

## Complete Trading Workflow Example

Here's a complete workflow demonstrating buying, checking portfolio, and selling:

```bash
# 1. Check initial balance
curl http://localhost:3000/api/v1/portfolio/balance

# 2. View available instruments
curl http://localhost:3000/api/v1/instruments

# 3. Place a MARKET BUY order for RELIANCE
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"symbol":"RELIANCE","orderType":"BUY","orderStyle":"MARKET","quantity":10}'

# 4. Check order status
curl http://localhost:3000/api/v1/orders/ORD-1001

# 5. View trades
curl http://localhost:3000/api/v1/trades

# 6. Check portfolio holdings
curl http://localhost:3000/api/v1/portfolio

# 7. Check updated balance
curl http://localhost:3000/api/v1/portfolio/balance

# 8. Place a MARKET SELL order for 5 shares
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"symbol":"RELIANCE","orderType":"SELL","orderStyle":"MARKET","quantity":5}'

# 9. Check portfolio summary with P&L
curl http://localhost:3000/api/v1/portfolio/summary
```
