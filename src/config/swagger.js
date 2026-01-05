/**
 * Swagger/OpenAPI Configuration
 * 
 * Sets up swagger-jsdoc for API documentation.
 * Documentation served at /api-docs endpoint.
 */

const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Swagger definition
 */
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Trading SDK API',
    version: '1.0.0',
    description: `

A simplified Trading API platform for the Bajaj Broking Campus Hiring Assignment.

### Features
- View available financial instruments
- Place buy and sell orders (MARKET/LIMIT)
- Check order status
- View executed trades
- Fetch portfolio holdings

### Authentication
All endpoints use mock authentication with a hardcoded user (userId: "user123").

### Order Execution Logic
- **MARKET orders**: Execute immediately at lastTradedPrice
- **LIMIT orders**:
  - BUY: Execute if lastTradedPrice <= limitPrice
  - SELL: Execute if lastTradedPrice >= limitPrice

### Initial Setup
- User starts with ₹500,000 cash balance
- 18 mock instruments available (NSE/BSE)
    `,
    contact: {
      name: 'API Support'
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    }
  ],
  tags: [
    {
      name: 'Instruments',
      description: 'Endpoints for fetching tradable instruments'
    },
    {
      name: 'Orders',
      description: 'Endpoints for order management (place, status, cancel)'
    },
    {
      name: 'Trades',
      description: 'Endpoints for viewing executed trades'
    },
    {
      name: 'Portfolio',
      description: 'Endpoints for portfolio and balance management'
    }
  ],
  components: {
    schemas: {
      Instrument: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            example: 'RELIANCE',
            description: 'Stock symbol'
          },
          exchange: {
            type: 'string',
            enum: ['NSE', 'BSE'],
            example: 'NSE',
            description: 'Stock exchange'
          },
          instrumentType: {
            type: 'string',
            enum: ['EQUITY'],
            example: 'EQUITY',
            description: 'Type of instrument'
          },
          lastTradedPrice: {
            type: 'number',
            example: 2450.75,
            description: 'Last traded price in INR'
          }
        }
      },
      Order: {
        type: 'object',
        properties: {
          orderId: {
            type: 'string',
            example: 'ORD-1001',
            description: 'Unique order identifier'
          },
          userId: {
            type: 'string',
            example: 'user123',
            description: 'User identifier'
          },
          symbol: {
            type: 'string',
            example: 'RELIANCE',
            description: 'Stock symbol'
          },
          exchange: {
            type: 'string',
            enum: ['NSE', 'BSE'],
            example: 'NSE'
          },
          orderType: {
            type: 'string',
            enum: ['BUY', 'SELL'],
            example: 'BUY',
            description: 'Order type'
          },
          orderStyle: {
            type: 'string',
            enum: ['MARKET', 'LIMIT'],
            example: 'MARKET',
            description: 'Order style'
          },
          quantity: {
            type: 'integer',
            example: 10,
            description: 'Number of shares'
          },
          price: {
            type: 'number',
            example: 2450.75,
            description: 'Execution/limit price'
          },
          status: {
            type: 'string',
            enum: ['NEW', 'PLACED', 'EXECUTED', 'CANCELLED'],
            example: 'EXECUTED',
            description: 'Current order status'
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Order creation timestamp'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Last update timestamp'
          }
        }
      },
      Trade: {
        type: 'object',
        properties: {
          tradeId: {
            type: 'string',
            example: 'TRD-5001',
            description: 'Unique trade identifier'
          },
          orderId: {
            type: 'string',
            example: 'ORD-1001',
            description: 'Associated order ID'
          },
          userId: {
            type: 'string',
            example: 'user123'
          },
          symbol: {
            type: 'string',
            example: 'RELIANCE'
          },
          exchange: {
            type: 'string',
            example: 'NSE'
          },
          tradeType: {
            type: 'string',
            enum: ['BUY', 'SELL'],
            example: 'BUY'
          },
          quantity: {
            type: 'integer',
            example: 10
          },
          price: {
            type: 'number',
            example: 2450.75
          },
          tradeValue: {
            type: 'number',
            example: 24507.5,
            description: 'Total trade value (quantity × price)'
          },
          executedAt: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      Holding: {
        type: 'object',
        properties: {
          userId: {
            type: 'string',
            example: 'user123'
          },
          symbol: {
            type: 'string',
            example: 'RELIANCE'
          },
          quantity: {
            type: 'integer',
            example: 10,
            description: 'Number of shares held'
          },
          averagePrice: {
            type: 'number',
            example: 2450.75,
            description: 'Average purchase price'
          },
          currentValue: {
            type: 'number',
            example: 24507.5,
            description: 'Current market value (quantity × lastTradedPrice)'
          },
          lastTradedPrice: {
            type: 'number',
            example: 2450.75
          }
        }
      },
      Balance: {
        type: 'object',
        properties: {
          userId: {
            type: 'string',
            example: 'user123'
          },
          availableCash: {
            type: 'number',
            example: 500000,
            description: 'Available cash for trading'
          },
          blockedCash: {
            type: 'number',
            example: 0,
            description: 'Cash blocked in pending orders'
          },
          totalCash: {
            type: 'number',
            example: 500000
          }
        }
      },
      PortfolioSummary: {
        type: 'object',
        properties: {
          userId: {
            type: 'string'
          },
          cashBalance: {
            type: 'number',
            description: 'Available cash'
          },
          holdingsCount: {
            type: 'integer',
            description: 'Number of unique holdings'
          },
          totalInvestment: {
            type: 'number',
            description: 'Total amount invested'
          },
          totalCurrentValue: {
            type: 'number',
            description: 'Current market value of holdings'
          },
          totalPnL: {
            type: 'number',
            description: 'Profit/Loss amount'
          },
          pnlPercentage: {
            type: 'number',
            description: 'Profit/Loss percentage'
          },
          portfolioValue: {
            type: 'number',
            description: 'Total portfolio value (cash + holdings)'
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'VALIDATION_ERROR'
              },
              message: {
                type: 'string',
                example: 'Quantity must be a positive integer'
              }
            }
          }
        }
      }
    },
    responses: {
      BadRequest: {
        description: 'Bad Request - Validation Error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      NotFound: {
        description: 'Resource Not Found',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      InternalError: {
        description: 'Internal Server Error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      }
    }
  }
};

/**
 * Swagger options
 */
const options = {
  swaggerDefinition,
  apis: [
    './src/controllers/*.js',
    './src/routes/*.js'
  ]
};

/**
 * Generate Swagger specification
 */
const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
