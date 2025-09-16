// Test WebSocket connection for chat system
const WebSocket = require('ws');

async function testWebSocket() {
  console.log('🔌 Testing WebSocket Connection...\n');

  const wsUrl = 'ws://localhost:3001';
  const userId = 'test-user-123';

  return new Promise((resolve, reject) => {
    console.log(`📡 Connecting to: ${wsUrl}?userId=${userId}`);
    
    const ws = new WebSocket(`${wsUrl}?userId=${userId}`);

    const timeout = setTimeout(() => {
      console.log('⏰ Connection timeout after 5 seconds');
      ws.close();
      resolve();
    }, 5000);

    ws.on('open', () => {
      console.log('✅ WebSocket connected successfully');
      clearTimeout(timeout);
      
      // Test sending a message
      const testMessage = {
        type: 'message',
        data: {
          conversationId: 'test-conversation',
          content: 'Hello from test!',
          type: 'text',
          senderId: userId
        }
      };
      
      console.log('📤 Sending test message...');
      ws.send(JSON.stringify(testMessage));
      
      // Close after test
      setTimeout(() => {
        ws.close();
        resolve();
      }, 1000);
    });

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('📥 Received message:', JSON.stringify(message, null, 2));
      } catch (error) {
        console.log('📥 Received raw data:', data.toString());
      }
    });

    ws.on('close', (code, reason) => {
      console.log(`🔌 WebSocket closed: ${code} - ${reason}`);
      clearTimeout(timeout);
      resolve();
    });

    ws.on('error', (error) => {
      console.log('❌ WebSocket error:', error.message);
      clearTimeout(timeout);
      resolve();
    });
  });
}

// Run the test
testWebSocket().then(() => {
  console.log('\n🎯 WebSocket test completed!');
}).catch(console.error);
