// Test typing indicators and presence system
const WebSocket = require('ws');

async function testTypingIndicators() {
  console.log('⌨️ Testing Typing Indicators and Presence System...\n');

  const wsUrl = 'ws://localhost:3001';
  const user1 = 'user1';
  const user2 = 'user2';
  const conversationId = 'test-conversation';

  return new Promise((resolve, reject) => {
    console.log('🔌 Connecting two users to test typing indicators...');
    
    // Connect user 1
    const ws1 = new WebSocket(`${wsUrl}?userId=${user1}`);
    let user1Connected = false;
    
    // Connect user 2
    const ws2 = new WebSocket(`${wsUrl}?userId=${user2}`);
    let user2Connected = false;
    
    const timeout = setTimeout(() => {
      console.log('⏰ Test timeout after 10 seconds');
      ws1.close();
      ws2.close();
      resolve();
    }, 10000);

    // User 1 event handlers
    ws1.on('open', () => {
      console.log('✅ User 1 connected');
      user1Connected = true;
      
      if (user2Connected) {
        startTypingTest();
      }
    });

    ws1.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'typing:indicator') {
          console.log(`📥 User 1 received typing indicator: ${message.data.senderId} is ${message.data.isTyping ? 'typing' : 'not typing'}`);
        }
      } catch (error) {
        console.log('📥 User 1 received raw data:', data.toString());
      }
    });

    ws1.on('close', () => {
      console.log('🔌 User 1 disconnected');
    });

    // User 2 event handlers
    ws2.on('open', () => {
      console.log('✅ User 2 connected');
      user2Connected = true;
      
      if (user1Connected) {
        startTypingTest();
      }
    });

    ws2.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'typing:indicator') {
          console.log(`📥 User 2 received typing indicator: ${message.data.senderId} is ${message.data.isTyping ? 'typing' : 'not typing'}`);
        }
      } catch (error) {
        console.log('📥 User 2 received raw data:', data.toString());
      }
    });

    ws2.on('close', () => {
      console.log('🔌 User 2 disconnected');
    });

    function startTypingTest() {
      console.log('\n🎯 Starting typing indicators test...');
      
      // Test 1: User 1 starts typing
      console.log('\n⌨️ Test 1: User 1 starts typing');
      const typingMessage1 = {
        type: 'typing',
        data: {
          conversationId,
          isTyping: true
        }
      };
      ws1.send(JSON.stringify(typingMessage1));
      
      // Wait a bit
      setTimeout(() => {
        // Test 2: User 1 stops typing
        console.log('\n⌨️ Test 2: User 1 stops typing');
        const stopTypingMessage1 = {
          type: 'typing',
          data: {
            conversationId,
            isTyping: false
          }
        };
        ws1.send(JSON.stringify(stopTypingMessage1));
        
        // Wait a bit
        setTimeout(() => {
          // Test 3: User 2 starts typing
          console.log('\n⌨️ Test 3: User 2 starts typing');
          const typingMessage2 = {
            type: 'typing',
            data: {
              conversationId,
              isTyping: true
            }
          };
          ws2.send(JSON.stringify(typingMessage2));
          
          // Wait a bit
          setTimeout(() => {
            // Test 4: User 2 stops typing
            console.log('\n⌨️ Test 4: User 2 stops typing');
            const stopTypingMessage2 = {
              type: 'typing',
              data: {
                conversationId,
                isTyping: false
              }
            };
            ws2.send(JSON.stringify(stopTypingMessage2));
            
            // Wait a bit then close
            setTimeout(() => {
              console.log('\n✅ Typing indicators test completed!');
              clearTimeout(timeout);
              ws1.close();
              ws2.close();
              resolve();
            }, 1000);
            
          }, 1000);
        }, 1000);
      }, 1000);
    }
  });
}

// Run the test
testTypingIndicators().then(() => {
  console.log('\n🎯 Typing indicators test completed!');
}).catch(console.error);
