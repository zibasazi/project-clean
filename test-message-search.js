// Test message search and filtering system
const fs = require('fs');
const path = require('path');

async function testMessageSearch() {
  console.log('🔍 Testing Message Search and Filtering System...\n');

  // Test 1: Create sample messages
  console.log('📝 Test 1: Creating sample messages...');
  
  const sampleMessages = [
    {
      id: 'msg_1',
      content: 'Hello everyone! How are you doing today?',
      type: 'text',
      senderId: 'user_1',
      senderName: 'John Doe',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:00:00Z').toISOString(),
      metadata: { language: 'en' }
    },
    {
      id: 'msg_2',
      content: 'مرحبا! كيف حالك؟',
      type: 'text',
      senderId: 'user_2',
      senderName: 'Ahmed Ali',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:05:00Z').toISOString(),
      metadata: { language: 'ar' }
    },
    {
      id: 'msg_3',
      content: 'I am working on a new project. It\'s going well!',
      type: 'text',
      senderId: 'user_1',
      senderName: 'John Doe',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:10:00Z').toISOString(),
      metadata: { language: 'en' }
    },
    {
      id: 'msg_4',
      content: 'That sounds great! What kind of project?',
      type: 'text',
      senderId: 'user_3',
      senderName: 'Sarah Smith',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:15:00Z').toISOString(),
      metadata: { language: 'en' }
    },
    {
      id: 'msg_5',
      content: 'It\'s a chat application with real-time features',
      type: 'text',
      senderId: 'user_1',
      senderName: 'John Doe',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:20:00Z').toISOString(),
      metadata: { language: 'en' }
    },
    {
      id: 'msg_6',
      content: 'Check out this image: [image.jpg]',
      type: 'image',
      senderId: 'user_2',
      senderName: 'Ahmed Ali',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:25:00Z').toISOString(),
      metadata: { language: 'en', fileName: 'image.jpg' }
    },
    {
      id: 'msg_7',
      content: 'Nice picture! Where was this taken?',
      type: 'text',
      senderId: 'user_3',
      senderName: 'Sarah Smith',
      conversationId: 'conv_1',
      timestamp: new Date('2025-09-14T10:30:00Z').toISOString(),
      metadata: { language: 'en' }
    }
  ];

  console.log(`✅ Created ${sampleMessages.length} sample messages`);

  // Test 2: Basic text search
  console.log('\n🔍 Test 2: Basic text search...');
  
  const searchQueries = [
    'hello',
    'project',
    'image',
    'chat',
    'مرحبا',
    'working'
  ];

  searchQueries.forEach(query => {
    console.log(`\n🔍 Searching for: "${query}"`);
    const results = searchMessages(sampleMessages, query);
    console.log(`   Found ${results.length} results:`);
    results.forEach((msg, index) => {
      console.log(`   ${index + 1}. ${msg.senderName}: ${msg.content.substring(0, 50)}...`);
    });
  });

  // Test 3: Search by sender
  console.log('\n👤 Test 3: Search by sender...');
  
  const senders = ['John Doe', 'Ahmed Ali', 'Sarah Smith'];
  senders.forEach(sender => {
    console.log(`\n👤 Messages from: ${sender}`);
    const results = searchBySender(sampleMessages, sender);
    console.log(`   Found ${results.length} messages`);
    results.forEach((msg, index) => {
      console.log(`   ${index + 1}. ${msg.content.substring(0, 50)}...`);
    });
  });

  // Test 4: Search by message type
  console.log('\n📄 Test 4: Search by message type...');
  
  const messageTypes = ['text', 'image', 'video', 'audio'];
  messageTypes.forEach(type => {
    console.log(`\n📄 Messages of type: ${type}`);
    const results = searchByType(sampleMessages, type);
    console.log(`   Found ${results.length} messages`);
    results.forEach((msg, index) => {
      console.log(`   ${index + 1}. ${msg.senderName}: ${msg.content.substring(0, 50)}...`);
    });
  });

  // Test 5: Search by date range
  console.log('\n📅 Test 5: Search by date range...');
  
  const startDate = new Date('2025-09-14T10:00:00Z');
  const endDate = new Date('2025-09-14T10:20:00Z');
  
  console.log(`📅 Messages between ${startDate.toISOString()} and ${endDate.toISOString()}`);
  const results = searchByDateRange(sampleMessages, startDate, endDate);
  console.log(`   Found ${results.length} messages`);
  results.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.senderName}: ${msg.content.substring(0, 50)}...`);
  });

  // Test 6: Advanced search with multiple criteria
  console.log('\n🔍 Test 6: Advanced search with multiple criteria...');
  
  const advancedQuery = {
    text: 'project',
    sender: 'John Doe',
    type: 'text',
    startDate: new Date('2025-09-14T10:00:00Z'),
    endDate: new Date('2025-09-14T11:00:00Z')
  };
  
  console.log('🔍 Advanced search criteria:');
  console.log(JSON.stringify(advancedQuery, null, 2));
  
  const advancedResults = advancedSearch(sampleMessages, advancedQuery);
  console.log(`\n   Found ${advancedResults.length} messages`);
  advancedResults.forEach((msg, index) => {
    console.log(`   ${index + 1}. ${msg.senderName}: ${msg.content}`);
  });

  // Test 7: Search performance
  console.log('\n⚡ Test 7: Search performance test...');
  
  const performanceMessages = generatePerformanceTestMessages(1000);
  const searchTerm = 'test';
  
  const startTime = Date.now();
  const performanceResults = searchMessages(performanceMessages, searchTerm);
  const endTime = Date.now();
  
  console.log(`📊 Searched ${performanceMessages.length} messages for "${searchTerm}"`);
  console.log(`📊 Found ${performanceResults.length} results`);
  console.log(`⚡ Search time: ${endTime - startTime}ms`);
  console.log(`📊 Average time per message: ${((endTime - startTime) / performanceMessages.length).toFixed(4)}ms`);

  console.log('\n🎯 Message search system test completed!');
}

// Helper functions
function searchMessages(messages, query) {
  const lowerQuery = query.toLowerCase();
  return messages.filter(msg => 
    msg.content.toLowerCase().includes(lowerQuery) ||
    msg.senderName.toLowerCase().includes(lowerQuery)
  );
}

function searchBySender(messages, senderName) {
  return messages.filter(msg => msg.senderName === senderName);
}

function searchByType(messages, type) {
  return messages.filter(msg => msg.type === type);
}

function searchByDateRange(messages, startDate, endDate) {
  return messages.filter(msg => {
    const msgDate = new Date(msg.timestamp);
    return msgDate >= startDate && msgDate <= endDate;
  });
}

function advancedSearch(messages, criteria) {
  return messages.filter(msg => {
    let matches = true;
    
    if (criteria.text) {
      matches = matches && msg.content.toLowerCase().includes(criteria.text.toLowerCase());
    }
    
    if (criteria.sender) {
      matches = matches && msg.senderName === criteria.sender;
    }
    
    if (criteria.type) {
      matches = matches && msg.type === criteria.type;
    }
    
    if (criteria.startDate) {
      matches = matches && new Date(msg.timestamp) >= criteria.startDate;
    }
    
    if (criteria.endDate) {
      matches = matches && new Date(msg.timestamp) <= criteria.endDate;
    }
    
    return matches;
  });
}

function generatePerformanceTestMessages(count) {
  const messages = [];
  const senders = ['John', 'Jane', 'Bob', 'Alice', 'Charlie'];
  const contents = [
    'This is a test message',
    'Hello world',
    'How are you doing?',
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
      timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      metadata: { language: 'en' }
    });
  }
  
  return messages;
}

// Run the test
testMessageSearch().catch(console.error);
