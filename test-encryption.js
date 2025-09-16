// Test message encryption system
const crypto = require('crypto');

async function testEncryption() {
  console.log('🔐 Testing Message Encryption System...\n');

  // Test 1: Generate encryption key
  console.log('🔑 Testing key generation...');
  const key = generateKey();
  console.log('✅ Generated key:', key.substring(0, 16) + '...');
  console.log('📊 Key length:', key.length, 'characters');

  // Test 2: Generate IV
  console.log('\n🎲 Testing IV generation...');
  const iv = generateIV();
  console.log('✅ Generated IV:', iv.substring(0, 16) + '...');
  console.log('📊 IV length:', iv.length, 'characters');

  // Test 3: Encrypt and decrypt messages
  console.log('\n🔒 Testing message encryption/decryption...');
  
  const testMessages = [
    'Hello World!',
    'This is a test message for the chat system.',
    'مرحبا! هذا رسالة باللغة العربية.',
    '🚀 Testing emoji support: 😀 🎉 🔥',
    'Special characters: !@#$%^&*()_+-=[]{}|;:,.<>?',
    'Long message: ' + 'A'.repeat(1000)
  ];

  testMessages.forEach((message, index) => {
    console.log(`\n📝 Test message ${index + 1}:`);
    console.log(`   Original: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`);
    
    try {
      // Encrypt
      const encrypted = encryptMessage(message, key, iv);
      console.log(`   Encrypted: ${encrypted.substring(0, 50)}...`);
      
      // Decrypt
      const decrypted = decryptMessage(encrypted, key, iv);
      console.log(`   Decrypted: ${decrypted.substring(0, 50)}${decrypted.length > 50 ? '...' : ''}`);
      
      // Verify
      const isMatch = message === decrypted;
      console.log(`   Match: ${isMatch ? '✅' : '❌'}`);
      
      if (!isMatch) {
        console.log(`   ❌ Original length: ${message.length}`);
        console.log(`   ❌ Decrypted length: ${decrypted.length}`);
      }
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  });

  // Test 4: Test with different keys
  console.log('\n🔑 Testing with different keys...');
  const key1 = generateKey();
  const key2 = generateKey();
  const testMessage = 'Secret message';
  
  const encrypted1 = encryptMessage(testMessage, key1, iv);
  const encrypted2 = encryptMessage(testMessage, key2, iv);
  
  console.log('✅ Encrypted with key1:', encrypted1.substring(0, 30) + '...');
  console.log('✅ Encrypted with key2:', encrypted2.substring(0, 30) + '...');
  console.log('🔍 Different keys produce different encryption:', encrypted1 !== encrypted2 ? '✅' : '❌');

  // Test 5: Test with different IVs
  console.log('\n🎲 Testing with different IVs...');
  const iv1 = generateIV();
  const iv2 = generateIV();
  
  const encrypted3 = encryptMessage(testMessage, key, iv1);
  const encrypted4 = encryptMessage(testMessage, key, iv2);
  
  console.log('✅ Encrypted with IV1:', encrypted3.substring(0, 30) + '...');
  console.log('✅ Encrypted with IV2:', encrypted4.substring(0, 30) + '...');
  console.log('🔍 Different IVs produce different encryption:', encrypted3 !== encrypted4 ? '✅' : '❌');

  // Test 6: Performance test
  console.log('\n⚡ Testing encryption performance...');
  const performanceMessage = 'Performance test message';
  const iterations = 1000;
  
  const startTime = Date.now();
  for (let i = 0; i < iterations; i++) {
    const encrypted = encryptMessage(performanceMessage, key, iv);
    const decrypted = decryptMessage(encrypted, key, iv);
  }
  const endTime = Date.now();
  
  const totalTime = endTime - startTime;
  const avgTime = totalTime / iterations;
  
  console.log(`✅ Processed ${iterations} messages in ${totalTime}ms`);
  console.log(`📊 Average time per message: ${avgTime.toFixed(2)}ms`);

  console.log('\n🎯 Encryption system test completed!');
}

// Helper functions
function generateKey() {
  return crypto.randomBytes(32).toString('hex');
}

function generateIV() {
  return crypto.randomBytes(16).toString('hex');
}

function encryptMessage(message, key, iv) {
  const cipher = crypto.createCipher('aes-256-cbc', key);
  cipher.setAutoPadding(true);
  
  let encrypted = cipher.update(message, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return encrypted;
}

function decryptMessage(encrypted, key, iv) {
  const decipher = crypto.createDecipher('aes-256-cbc', key);
  decipher.setAutoPadding(true);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Run the test
testEncryption().catch(console.error);
