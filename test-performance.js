// Test performance and optimization
const fs = require('fs');
const path = require('path');

async function testPerformance() {
  console.log('⚡ Testing Performance and Optimization...\n');

  // Test 1: Memory usage
  console.log('🧠 Test 1: Memory usage test...');
  
  const initialMemory = process.memoryUsage();
  console.log('📊 Initial memory usage:');
  console.log(`   RSS: ${(initialMemory.rss / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Used: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Total: ${(initialMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`);

  // Test 2: Message processing performance
  console.log('\n📨 Test 2: Message processing performance...');
  
  const messageCount = 10000;
  const messages = generateTestMessages(messageCount);
  
  const startTime = Date.now();
  
  // Process messages
  const processedMessages = messages.map(msg => ({
    ...msg,
    processed: true,
    processedAt: new Date().toISOString()
  }));
  
  const endTime = Date.now();
  const processingTime = endTime - startTime;
  
  console.log(`📊 Processed ${messageCount} messages in ${processingTime}ms`);
  console.log(`⚡ Average time per message: ${(processingTime / messageCount).toFixed(4)}ms`);
  console.log(`📊 Messages per second: ${Math.round(messageCount / (processingTime / 1000))}`);

  // Test 3: Search performance
  console.log('\n🔍 Test 3: Search performance...');
  
  const searchQueries = ['hello', 'world', 'test', 'message', 'chat'];
  
  searchQueries.forEach(query => {
    const startTime = Date.now();
    const results = searchMessages(processedMessages, query);
    const endTime = Date.now();
    
    console.log(`🔍 Search "${query}": ${results.length} results in ${endTime - startTime}ms`);
  });

  // Test 4: Memory usage after processing
  console.log('\n🧠 Test 4: Memory usage after processing...');
  
  const afterMemory = process.memoryUsage();
  console.log('📊 Memory usage after processing:');
  console.log(`   RSS: ${(afterMemory.rss / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Used: ${(afterMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Total: ${(afterMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`);
  
  const memoryIncrease = afterMemory.heapUsed - initialMemory.heapUsed;
  console.log(`📊 Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`);

  // Test 5: Debouncing performance
  console.log('\n⏱️ Test 5: Debouncing performance...');
  
  const debounceDelay = 100;
  const debounceTest = debounce((value) => {
    console.log(`   Debounced value: ${value}`);
  }, debounceDelay);
  
  const startTime2 = Date.now();
  
  // Simulate rapid calls
  for (let i = 0; i < 100; i++) {
    debounceTest(`value_${i}`);
  }
  
  // Wait for debounce to complete
  await new Promise(resolve => setTimeout(resolve, debounceDelay + 50));
  
  const endTime2 = Date.now();
  console.log(`⚡ Debounce test completed in ${endTime2 - startTime2}ms`);

  // Test 6: Throttling performance
  console.log('\n🚦 Test 6: Throttling performance...');
  
  const throttleDelay = 50;
  const throttleTest = throttle((value) => {
    console.log(`   Throttled value: ${value}`);
  }, throttleDelay);
  
  const startTime3 = Date.now();
  
  // Simulate rapid calls
  for (let i = 0; i < 100; i++) {
    throttleTest(`value_${i}`);
  }
  
  // Wait for throttle to complete
  await new Promise(resolve => setTimeout(resolve, throttleDelay + 50));
  
  const endTime3 = Date.now();
  console.log(`⚡ Throttle test completed in ${endTime3 - startTime3}ms`);

  // Test 7: Caching performance
  console.log('\n💾 Test 7: Caching performance...');
  
  const cache = new Map();
  const cacheHits = { count: 0 };
  const cacheMisses = { count: 0 };
  
  const getCachedValue = (key) => {
    if (cache.has(key)) {
      cacheHits.count++;
      return cache.get(key);
    } else {
      cacheMisses.count++;
      const value = expensiveOperation(key);
      cache.set(key, value);
      return value;
    }
  };
  
  const startTime4 = Date.now();
  
  // Test cache performance
  for (let i = 0; i < 1000; i++) {
    const key = `key_${i % 100}`; // 100 unique keys, 1000 calls
    getCachedValue(key);
  }
  
  const endTime4 = Date.now();
  
  console.log(`📊 Cache hits: ${cacheHits.count}`);
  console.log(`📊 Cache misses: ${cacheMisses.count}`);
  console.log(`📊 Hit rate: ${((cacheHits.count / (cacheHits.count + cacheMisses.count)) * 100).toFixed(2)}%`);
  console.log(`⚡ Cache test completed in ${endTime4 - startTime4}ms`);

  // Test 8: Lazy loading performance
  console.log('\n🔄 Test 8: Lazy loading performance...');
  
  const lazyLoadTest = (items, batchSize = 10) => {
    const results = [];
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      results.push(...batch);
    }
    return results;
  };
  
  const largeArray = Array.from({ length: 1000 }, (_, i) => `item_${i}`);
  
  const startTime5 = Date.now();
  const lazyResults = lazyLoadTest(largeArray, 50);
  const endTime5 = Date.now();
  
  console.log(`📊 Lazy loaded ${largeArray.length} items in batches of 50`);
  console.log(`⚡ Lazy loading completed in ${endTime5 - startTime5}ms`);

  // Test 9: Memory cleanup
  console.log('\n🧹 Test 9: Memory cleanup...');
  
  // Clear large arrays
  messages.length = 0;
  processedMessages.length = 0;
  cache.clear();
  
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
  
  const finalMemory = process.memoryUsage();
  console.log('📊 Memory usage after cleanup:');
  console.log(`   RSS: ${(finalMemory.rss / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Used: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Heap Total: ${(finalMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`);

  console.log('\n🎯 Performance test completed!');
}

// Helper functions
function generateTestMessages(count) {
  const messages = [];
  const senders = ['John', 'Jane', 'Bob', 'Alice', 'Charlie'];
  const contents = [
    'Hello world',
    'How are you?',
    'This is a test message',
    'Working on a project',
    'Meeting at 3 PM',
    'Call me later',
    'See you tomorrow',
    'Have a great day',
    'Thanks for your help',
    'Let me know if you need anything'
  ];
  
  for (let i = 0; i < count; i++) {
    messages.push({
      id: `msg_${i}`,
      content: contents[i % contents.length] + ` ${i}`,
      type: 'text',
      senderId: `user_${i % 5}`,
      senderName: senders[i % senders.length],
      conversationId: 'conv_1',
      timestamp: new Date().toISOString()
    });
  }
  
  return messages;
}

function searchMessages(messages, query) {
  const lowerQuery = query.toLowerCase();
  return messages.filter(msg => 
    msg.content.toLowerCase().includes(lowerQuery) ||
    msg.senderName.toLowerCase().includes(lowerQuery)
  );
}

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

function throttle(func, delay) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func.apply(this, args);
    }
  };
}

function expensiveOperation(key) {
  // Simulate expensive operation
  let result = 0;
  for (let i = 0; i < 1000; i++) {
    result += key.length * i;
  }
  return result;
}

// Run the test
testPerformance().catch(console.error);
