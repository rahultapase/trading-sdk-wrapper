/**
 * Mock Authentication Middleware
 * 
 * Simulates authentication by adding a hardcoded userId to all requests.
 * In a production environment, this would validate JWT tokens or session cookies.
 * 
 * Mock User:
 * - userId: "user123"
 */

/**
 * Mock user ID - same as defined in .env
 */
const MOCK_USER_ID = process.env.MOCK_USER_ID || 'user123';

/**
 * Mock authentication middleware
 * Adds userId to the request object for all routes
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Next middleware function
 */
const authMock = (req, res, next) => {
  // In a real application, you would:
  // 1. Extract token from Authorization header
  // 2. Validate the token
  // 3. Decode user information from the token
  // 4. Attach user info to req.user
  
  // For this mock implementation, we simply add a hardcoded userId
  req.userId = MOCK_USER_ID;
  req.user = {
    id: MOCK_USER_ID,
    name: 'Test User',
    email: 'testuser@example.com',
    isAuthenticated: true
  };
  
  next();
};

module.exports = authMock;
