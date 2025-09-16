// Test offline queue and message persistence system
const fs = require('fs');
const path = require('path');

async function testOfflineQueue() {
  console.log('📱 Testing Offline Queue and Message Persistence...\n');

  // Test 1: Create offline queue
  console.log('📝 Test 1: Creating offline queue...');
  
  const offlineQueue = {
    messages: [],
    maxSize: 100,
    storageKey: 'chat_offline_queue'
  };

  console.log('✅ Offline queue created');
  console.log(`📊 Max size: ${offlineQueue.maxSize}`);
  console.log(`🔑 Storage key: ${offlineQueue.storageKey}`);

  // Test 2: Add messages to queue
  console.log('\n📨 Test 2: Adding messages to offline queue...');
  
  const testMessages = [
    {
      id: 'msg_1',
      content: 'Hello! This message was sent while offline',
      type: 'text',
      senderId: 'user_1',
      conversationId: 'conv_1',
      timestamp: new Date().toISOString(),
      status: 'pending'
    },
    {
      id: 'msg_2',
      content: 'How are you doing?',
      type: 'text',
      senderId: 'user_1',
      conversationId: 'conv_1',
      timestamp: new Date().toISOString(),
      status: 'pending'
    },
    {
      id: 'msg_3',
      content: 'I will be back online soon',
      type: 'text',
      senderId: 'user_1',
      conversationId: 'conv_1',
      timestamp: new Date().toISOString(),
      status: 'pending'
    }
  ];

  testMessages.forEach((msg, index) => {
    addToOfflineQueue(offlineQueue, msg);
    console.log(`✅ Added message ${index + 1}: ${msg.content.substring(0, 30)}...`);
  });

  console.log(`📊 Queue size: ${offlineQueue.messages.length}`);

  // Test 3: Test queue persistence
  console.log('\n💾 Test 3: Testing queue persistence...');
  
  const queueData = JSON.stringify(offlineQueue.messages);
  const tempFile = path.join(__dirname, 'temp_offline_queue.json');
  
  try {
    fs.writeFileSync(tempFile, queueData);
    console.log('✅ Queue saved to file');
    
    const loadedData = fs.readFileSync(tempFile, 'utf8');
    const loadedQueue = JSON.parse(loadedData);
    console.log(`✅ Queue loaded from file: ${loadedQueue.length} messages`);
    
    // Cleanup
    fs.unlinkSync(tempFile);
    console.log('✅ Temp file cleaned up');
    
  } catch (error) {
    console.log('❌ Error with file persistence:', error.message);
  }

  // Test 4: Test message status updates
  console.log('\n🔄 Test 4: Testing message status updates...');
  
  const statuses = ['pending', 'sending', 'sent', 'failed', 'retrying'];
  
  statuses.forEach((status, index) => {
    if (offlineQueue.messages[index]) {
      updateMessageStatus(offlineQueue, offlineQueue.messages[index].id, status);
      console.log(`✅ Message ${index + 1} status updated to: ${status}`);
    }
  });

  // Test 5: Test queue filtering
  console.log('\n🔍 Test 5: Testing queue filtering...');
  
  const pendingMessages = offlineQueue.messages.filter(msg => msg.status === 'pending');
  const sentMessages = offlineQueue.messages.filter(msg => msg.status === 'sent');
  const failedMessages = offlineQueue.messages.filter(msg => msg.status === 'failed');
  
  console.log(`📊 Pending messages: ${pendingMessages.length}`);
  console.log(`📊 Sent messages: ${sentMessages.length}`);
  console.log(`📊 Failed messages: ${failedMessages.length}`);

  // Test 6: Test retry mechanism
  console.log('\n🔄 Test 6: Testing retry mechanism...');
  
  const retryableMessages = offlineQueue.messages.filter(msg => 
    msg.status === 'failed' || msg.status === 'retrying'
  );
  
  console.log(`📊 Retryable messages: ${retryableMessages.length}`);
  
  retryableMessages.forEach((msg, index) => {
    const retryCount = msg.retryCount || 0;
    const maxRetries = 3;
    
    if (retryCount < maxRetries) {
      msg.retryCount = retryCount + 1;
      msg.status = 'retrying';
      msg.lastRetry = new Date().toISOString();
      console.log(`✅ Message ${index + 1} queued for retry (attempt ${msg.retryCount})`);
    } else {
      msg.status = 'permanently_failed';
      console.log(`❌ Message ${index + 1} permanently failed after ${maxRetries} retries`);
    }
  });

  // Test 7: Test queue cleanup
  console.log('\n🧹 Test 7: Testing queue cleanup...');
  
  const beforeCleanup = offlineQueue.messages.length;
  cleanupOfflineQueue(offlineQueue);
  const afterCleanup = offlineQueue.messages.length;
  
  console.log(`📊 Messages before cleanup: ${beforeCleanup}`);
  console.log(`📊 Messages after cleanup: ${afterCleanup}`);
  console.log(`📊 Messages removed: ${beforeCleanup - afterCleanup}`);

  // Test 8: Test queue size limits
  console.log('\n📏 Test 8: Testing queue size limits...');
  
  const largeQueue = { messages: [], maxSize: 5 };
  
  // Add more messages than the limit
  for (let i = 0; i < 10; i++) {
    const msg = {
      id: `msg_${i}`,
      content: `Message ${i}`,
      type: 'text',
      senderId: 'user_1',
      conversationId: 'conv_1',
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    
    addToOfflineQueue(largeQueue, msg);
  }
  
  console.log(`📊 Queue size: ${largeQueue.messages.length}`);
  console.log(`📊 Max size: ${largeQueue.maxSize}`);
  console.log(`✅ Queue respects size limit: ${largeQueue.messages.length <= largeQueue.maxSize ? 'Yes' : 'No'}`);

  // Test 9: Test message deduplication
  console.log('\n🔍 Test 9: Testing message deduplication...');
  
  const duplicateQueue = { messages: [], maxSize: 10 };
  
  const duplicateMessage = {
    id: 'msg_duplicate',
    content: 'This is a duplicate message',
    type: 'text',
    senderId: 'user_1',
    conversationId: 'conv_1',
    timestamp: new Date().toISOString(),
    status: 'pending'
  };
  
  // Add the same message twice
  addToOfflineQueue(duplicateQueue, duplicateMessage);
  addToOfflineQueue(duplicateQueue, duplicateMessage);
  
  console.log(`📊 Queue size after adding duplicate: ${duplicateQueue.messages.length}`);
  console.log(`✅ Duplicate prevention: ${duplicateQueue.messages.length === 1 ? 'Yes' : 'No'}`);

  console.log('\n🎯 Offline queue system test completed!');
}

// Helper functions
function addToOfflineQueue(queue, message) {
  // Check if message already exists
  const exists = queue.messages.some(msg => msg.id === message.id);
  if (exists) {
    return false;
  }
  
  // Check queue size limit
  if (queue.messages.length >= queue.maxSize) {
    // Remove oldest message
    queue.messages.shift();
  }
  
  // Add message to queue
  queue.messages.push(message);
  return true;
}

function updateMessageStatus(queue, messageId, status) {
  const message = queue.messages.find(msg => msg.id === messageId);
  if (message) {
    message.status = status;
    message.updatedAt = new Date().toISOString();
  }
}

function cleanupOfflineQueue(queue) {
  // Remove sent messages and permanently failed messages
  queue.messages = queue.messages.filter(msg => 
    msg.status !== 'sent' && msg.status !== 'permanently_failed'
  );
}

// Run the test
testOfflineQueue().catch(console.error);
