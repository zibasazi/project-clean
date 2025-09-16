// Test file upload system
const fs = require('fs');
const path = require('path');

async function testFileUpload() {
  console.log('📁 Testing File Upload System...\n');

  // Test 1: Create a test file
  console.log('📝 Creating test file...');
  const testContent = 'This is a test file for chat system upload testing.';
  const testFilePath = path.join(__dirname, 'test-file.txt');
  
  try {
    fs.writeFileSync(testFilePath, testContent);
    console.log('✅ Test file created:', testFilePath);
    
    // Get file stats
    const stats = fs.statSync(testFilePath);
    console.log('📊 File size:', stats.size, 'bytes');
    console.log('📅 Created:', stats.birthtime);
    
  } catch (error) {
    console.log('❌ Error creating test file:', error.message);
    return;
  }

  // Test 2: Validate file types
  console.log('\n🔍 Testing file type validation...');
  
  const testFiles = [
    { name: 'test.txt', type: 'text/plain', size: testContent.length },
    { name: 'test.jpg', type: 'image/jpeg', size: 1024 },
    { name: 'test.mp4', type: 'video/mp4', size: 1024 * 1024 },
    { name: 'test.mp3', type: 'audio/mp3', size: 1024 * 512 },
    { name: 'test.pdf', type: 'application/pdf', size: 1024 * 1024 * 2 }
  ];

  testFiles.forEach(file => {
    console.log(`📄 Testing ${file.name}:`);
    console.log(`   Type: ${file.type}`);
    console.log(`   Size: ${file.size} bytes`);
    
    // Simulate file validation
    const isValidType = isValidFileType(file.type);
    const isValidSize = isValidFileSize(file.type, file.size);
    
    console.log(`   Valid Type: ${isValidType ? '✅' : '❌'}`);
    console.log(`   Valid Size: ${isValidSize ? '✅' : '❌'}`);
    console.log(`   Overall: ${isValidType && isValidSize ? '✅' : '❌'}`);
    console.log('');
  });

  // Test 3: Test file path generation
  console.log('🗂️ Testing file path generation...');
  const conversationId = 'test-conversation-123';
  const messageId = 'test-message-456';
  const fileName = 'test-file.txt';
  
  const filePath = generateFilePath(conversationId, messageId, fileName);
  console.log('📁 Generated path:', filePath);

  // Test 4: Test file ID generation
  console.log('\n🆔 Testing file ID generation...');
  const fileId = generateFileId(fileName, messageId);
  console.log('🆔 Generated file ID:', fileId);

  // Cleanup
  console.log('\n🧹 Cleaning up test file...');
  try {
    fs.unlinkSync(testFilePath);
    console.log('✅ Test file deleted');
  } catch (error) {
    console.log('❌ Error deleting test file:', error.message);
  }

  console.log('\n🎯 File upload system test completed!');
}

// Helper functions
function isValidFileType(mimeType) {
  const allowedTypes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'video/quicktime',
    'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg',
    'application/pdf', 'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  return allowedTypes.includes(mimeType);
}

function isValidFileSize(mimeType, size) {
  const maxSizes = {
    'image/jpeg': 10 * 1024 * 1024, // 10MB
    'image/png': 10 * 1024 * 1024,
    'image/webp': 10 * 1024 * 1024,
    'image/gif': 10 * 1024 * 1024,
    'video/mp4': 100 * 1024 * 1024, // 100MB
    'video/webm': 100 * 1024 * 1024,
    'video/quicktime': 100 * 1024 * 1024,
    'audio/mp3': 20 * 1024 * 1024, // 20MB
    'audio/wav': 20 * 1024 * 1024,
    'audio/ogg': 20 * 1024 * 1024,
    'audio/mpeg': 20 * 1024 * 1024,
    'application/pdf': 50 * 1024 * 1024, // 50MB
    'text/plain': 50 * 1024 * 1024,
    'application/msword': 50 * 1024 * 1024,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 50 * 1024 * 1024
  };
  
  const maxSize = maxSizes[mimeType] || 50 * 1024 * 1024; // Default 50MB
  return size <= maxSize;
}

function generateFilePath(conversationId, messageId, fileName) {
  return `chat/${conversationId}/${messageId}/${fileName}`;
}

function generateFileId(fileName, messageId) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  const extension = path.extname(fileName);
  return `${messageId}_${timestamp}_${random}${extension}`;
}

// Run the test
testFileUpload().catch(console.error);
