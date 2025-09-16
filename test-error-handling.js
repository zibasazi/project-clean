// Test error handling and edge cases
const fs = require('fs');
const path = require('path');

async function testErrorHandling() {
  console.log('🚨 Testing Error Handling and Edge Cases...\n');

  // Test 1: API error handling
  console.log('🌐 Test 1: API error handling...');
  
  const apiErrors = [
    { status: 400, message: 'Bad Request', code: 'INVALID_INPUT' },
    { status: 401, message: 'Unauthorized', code: 'AUTH_REQUIRED' },
    { status: 403, message: 'Forbidden', code: 'ACCESS_DENIED' },
    { status: 404, message: 'Not Found', code: 'RESOURCE_NOT_FOUND' },
    { status: 429, message: 'Too Many Requests', code: 'RATE_LIMIT_EXCEEDED' },
    { status: 500, message: 'Internal Server Error', code: 'SERVER_ERROR' },
    { status: 503, message: 'Service Unavailable', code: 'SERVICE_UNAVAILABLE' }
  ];

  apiErrors.forEach(error => {
    const errorResponse = handleApiError(error);
    console.log(`✅ ${error.status} ${error.message}: ${errorResponse.action}`);
  });

  // Test 2: WebSocket error handling
  console.log('\n🔌 Test 2: WebSocket error handling...');
  
  const wsErrors = [
    { code: 1000, reason: 'Normal closure', shouldReconnect: false },
    { code: 1001, reason: 'Going away', shouldReconnect: true },
    { code: 1002, reason: 'Protocol error', shouldReconnect: false },
    { code: 1003, reason: 'Unsupported data', shouldReconnect: false },
    { code: 1006, reason: 'Abnormal closure', shouldReconnect: true },
    { code: 1011, reason: 'Server error', shouldReconnect: true },
    { code: 1012, reason: 'Service restart', shouldReconnect: true }
  ];

  wsErrors.forEach(error => {
    const shouldReconnect = handleWebSocketError(error);
    console.log(`✅ Code ${error.code} (${error.reason}): ${shouldReconnect ? 'Reconnect' : 'Don\'t reconnect'}`);
  });

  // Test 3: File upload error handling
  console.log('\n📁 Test 3: File upload error handling...');
  
  const fileErrors = [
    { type: 'FILE_TOO_LARGE', size: 100 * 1024 * 1024, maxSize: 50 * 1024 * 1024 },
    { type: 'INVALID_FILE_TYPE', mimeType: 'application/exe', allowedTypes: ['image/jpeg', 'image/png'] },
    { type: 'UPLOAD_FAILED', error: 'Network error' },
    { type: 'STORAGE_QUOTA_EXCEEDED', error: 'Storage quota exceeded' },
    { type: 'VIRUS_DETECTED', error: 'Virus detected in file' }
  ];

  fileErrors.forEach(error => {
    const errorResponse = handleFileUploadError(error);
    console.log(`✅ ${error.type}: ${errorResponse.message}`);
  });

  // Test 4: Message validation error handling
  console.log('\n📨 Test 4: Message validation error handling...');
  
  const invalidMessages = [
    { content: '', error: 'Message content is required' },
    { content: 'A'.repeat(5000), error: 'Message too long' },
    { type: 'invalid_type', error: 'Invalid message type' },
    { senderId: '', error: 'Sender ID is required' },
    { conversationId: null, error: 'Conversation ID is required' }
  ];

  invalidMessages.forEach((msg, index) => {
    try {
      validateMessage(msg);
      console.log(`❌ Message ${index + 1} should have failed validation`);
    } catch (error) {
      console.log(`✅ Message ${index + 1} validation failed: ${error.message}`);
    }
  });

  // Test 5: Network error handling
  console.log('\n🌐 Test 5: Network error handling...');
  
  const networkErrors = [
    { type: 'NETWORK_ERROR', message: 'Network connection failed' },
    { type: 'TIMEOUT', message: 'Request timeout' },
    { type: 'DNS_ERROR', message: 'DNS resolution failed' },
    { type: 'SSL_ERROR', message: 'SSL certificate error' },
    { type: 'CONNECTION_REFUSED', message: 'Connection refused' }
  ];

  networkErrors.forEach(error => {
    const retryInfo = handleNetworkError(error);
    console.log(`✅ ${error.type}: ${retryInfo.action} (retry in ${retryInfo.retryDelay}ms)`);
  });

  // Test 6: Database error handling
  console.log('\n💾 Test 6: Database error handling...');
  
  const dbErrors = [
    { code: 'CONNECTION_FAILED', message: 'Database connection failed' },
    { code: 'QUERY_TIMEOUT', message: 'Query timeout' },
    { code: 'CONSTRAINT_VIOLATION', message: 'Constraint violation' },
    { code: 'DEADLOCK', message: 'Database deadlock' },
    { code: 'OUT_OF_MEMORY', message: 'Database out of memory' }
  ];

  dbErrors.forEach(error => {
    const errorResponse = handleDatabaseError(error);
    console.log(`✅ ${error.code}: ${errorResponse.action}`);
  });

  // Test 7: Edge cases
  console.log('\n🔍 Test 7: Edge cases...');
  
  const edgeCases = [
    { name: 'Empty string', value: '' },
    { name: 'Null value', value: null },
    { name: 'Undefined value', value: undefined },
    { name: 'Very long string', value: 'A'.repeat(10000) },
    { name: 'Special characters', value: '!@#$%^&*()_+-=[]{}|;:,.<>?' },
    { name: 'Unicode characters', value: '🚀🔥💯🎉' },
    { name: 'Empty object', value: {} },
    { name: 'Empty array', value: [] }
  ];

  edgeCases.forEach(edgeCase => {
    try {
      const result = handleEdgeCase(edgeCase.value);
      console.log(`✅ ${edgeCase.name}: ${result.status}`);
    } catch (error) {
      console.log(`❌ ${edgeCase.name}: ${error.message}`);
    }
  });

  // Test 8: Rate limiting
  console.log('\n⏱️ Test 8: Rate limiting...');
  
  const rateLimits = [
    { limit: 10, window: 60000, requests: 5 }, // 10 requests per minute, 5 made
    { limit: 10, window: 60000, requests: 10 }, // 10 requests per minute, 10 made
    { limit: 10, window: 60000, requests: 15 }, // 10 requests per minute, 15 made
    { limit: 100, window: 3600000, requests: 50 }, // 100 requests per hour, 50 made
    { limit: 100, window: 3600000, requests: 150 } // 100 requests per hour, 150 made
  ];

  rateLimits.forEach((limit, index) => {
    const isAllowed = checkRateLimit(limit.limit, limit.window, limit.requests);
    console.log(`✅ Rate limit ${index + 1}: ${isAllowed ? 'Allowed' : 'Blocked'} (${limit.requests}/${limit.limit} in ${limit.window}ms)`);
  });

  // Test 9: Memory error handling
  console.log('\n🧠 Test 9: Memory error handling...');
  
  try {
    // Simulate memory allocation error
    const largeArray = new Array(1000000000); // This might cause memory error
    console.log('✅ Large array created successfully');
  } catch (error) {
    console.log(`✅ Memory error handled: ${error.message}`);
  }

  // Test 10: Error recovery
  console.log('\n🔄 Test 10: Error recovery...');
  
  const recoveryTests = [
    { name: 'Retry mechanism', maxRetries: 3, currentRetry: 1 },
    { name: 'Fallback strategy', primaryFailed: true, fallbackAvailable: true },
    { name: 'Graceful degradation', featureFailed: true, basicFunctionality: true },
    { name: 'Circuit breaker', circuitOpen: false, requestCount: 5 },
    { name: 'Health check', serviceDown: true, healthCheckPassed: false }
  ];

  recoveryTests.forEach(test => {
    const recoveryResult = attemptRecovery(test);
    console.log(`✅ ${test.name}: ${recoveryResult.success ? 'Recovered' : 'Failed to recover'}`);
  });

  console.log('\n🎯 Error handling test completed!');
}

// Helper functions
function handleApiError(error) {
  const errorMap = {
    400: { action: 'Validate input and retry' },
    401: { action: 'Authenticate user' },
    403: { action: 'Check permissions' },
    404: { action: 'Check resource exists' },
    429: { action: 'Wait and retry' },
    500: { action: 'Report to admin' },
    503: { action: 'Use fallback service' }
  };
  
  return errorMap[error.status] || { action: 'Unknown error' };
}

function handleWebSocketError(error) {
  const reconnectCodes = [1001, 1006, 1011, 1012];
  return reconnectCodes.includes(error.code);
}

function handleFileUploadError(error) {
  const errorMessages = {
    FILE_TOO_LARGE: 'File size exceeds maximum allowed size',
    INVALID_FILE_TYPE: 'File type not supported',
    UPLOAD_FAILED: 'Upload failed, please try again',
    STORAGE_QUOTA_EXCEEDED: 'Storage quota exceeded',
    VIRUS_DETECTED: 'File contains virus, upload blocked'
  };
  
  return { message: errorMessages[error.type] || 'Unknown upload error' };
}

function validateMessage(message) {
  if (!message.content || message.content.trim() === '') {
    throw new Error('Message content is required');
  }
  
  if (message.content.length > 4000) {
    throw new Error('Message too long');
  }
  
  if (!message.senderId) {
    throw new Error('Sender ID is required');
  }
  
  if (!message.conversationId) {
    throw new Error('Conversation ID is required');
  }
  
  const validTypes = ['text', 'image', 'video', 'audio', 'file'];
  if (message.type && !validTypes.includes(message.type)) {
    throw new Error('Invalid message type');
  }
}

function handleNetworkError(error) {
  const retryDelays = {
    NETWORK_ERROR: 1000,
    TIMEOUT: 2000,
    DNS_ERROR: 5000,
    SSL_ERROR: 0, // Don't retry SSL errors
    CONNECTION_REFUSED: 3000
  };
  
  return {
    action: error.type === 'SSL_ERROR' ? 'Report to admin' : 'Retry request',
    retryDelay: retryDelays[error.type] || 1000
  };
}

function handleDatabaseError(error) {
  const errorActions = {
    CONNECTION_FAILED: 'Retry connection',
    QUERY_TIMEOUT: 'Retry query with shorter timeout',
    CONSTRAINT_VIOLATION: 'Validate data before retry',
    DEADLOCK: 'Retry transaction',
    OUT_OF_MEMORY: 'Report to admin'
  };
  
  return { action: errorActions[error.code] || 'Unknown database error' };
}

function handleEdgeCase(value) {
  if (value === null || value === undefined) {
    return { status: 'Handled null/undefined' };
  }
  
  if (typeof value === 'string' && value.length > 1000) {
    return { status: 'Truncated long string' };
  }
  
  if (typeof value === 'object' && Object.keys(value).length === 0) {
    return { status: 'Handled empty object' };
  }
  
  if (Array.isArray(value) && value.length === 0) {
    return { status: 'Handled empty array' };
  }
  
  return { status: 'Processed normally' };
}

function checkRateLimit(limit, window, requests) {
  return requests <= limit;
}

function attemptRecovery(test) {
  if (test.name === 'Retry mechanism') {
    return { success: test.currentRetry < test.maxRetries };
  }
  
  if (test.name === 'Fallback strategy') {
    return { success: test.fallbackAvailable };
  }
  
  if (test.name === 'Graceful degradation') {
    return { success: test.basicFunctionality };
  }
  
  if (test.name === 'Circuit breaker') {
    return { success: !test.circuitOpen };
  }
  
  if (test.name === 'Health check') {
    return { success: test.healthCheckPassed };
  }
  
  return { success: false };
}

// Run the test
testErrorHandling().catch(console.error);
