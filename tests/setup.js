/**
 * Jest Test Setup
 * 
 * This file runs before each test file.
 * Sets NODE_ENV to 'test' to prevent server auto-start.
 */

// Set test environment
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error'; // Reduce log noise during tests

// Increase timeout for slower machines
jest.setTimeout(10000);
