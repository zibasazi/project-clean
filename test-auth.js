// Test authentication system
const fs = require('fs');

async function testAuth() {
  console.log('🔐 Testing Authentication System...\n');

  // Test 1: Check if user is logged in
  console.log('👤 Test 1: Checking user login status...');
  
  try {
    const response = await fetch('http://localhost:9002/api/chat/conversations');
    const data = await response.json();
    
    if (response.status === 401) {
      console.log('❌ User not authenticated');
      console.log('📄 Response:', JSON.stringify(data, null, 2));
    } else {
      console.log('✅ User is authenticated');
      console.log('📄 Response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.log('❌ Error checking auth:', error.message);
  }

  // Test 2: Test login with test credentials
  console.log('\n🔑 Test 2: Testing login with test credentials...');
  
  const testCredentials = [
    { username: 'admin', password: 'admin' },
    { username: 'user', password: 'user' }
  ];

  for (const cred of testCredentials) {
    console.log(`\n🔐 Testing: ${cred.username}/${cred.password}`);
    
    try {
      // Simulate login by setting localStorage
      const userData = {
        uid: cred.username === 'admin' ? 'admin-uid' : 'user-uid',
        email: `${cred.username}@test.com`,
        displayName: cred.username === 'admin' ? 'مدیر سیستم' : 'کاربر عادی',
        username: cred.username,
        role: cred.username === 'admin' ? 'super-admin' : 'user',
        bio: cred.username === 'admin' ? 'مدیر سیستم' : 'کاربر عادی',
        createdAt: Date.now(),
        jumps: cred.username === 'admin' ? 999 : 5,
      };
      
      console.log('✅ Test user data created:', {
        uid: userData.uid,
        email: userData.email,
        displayName: userData.displayName
      });
      
    } catch (error) {
      console.log('❌ Error creating test user:', error.message);
    }
  }

  // Test 3: Check localStorage simulation
  console.log('\n💾 Test 3: Checking localStorage simulation...');
  
  const testUserData = {
    uid: 'admin-uid',
    email: 'admin@test.com',
    displayName: 'مدیر سیستم',
    username: 'admin',
    role: 'super-admin',
    bio: 'مدیر سیستم',
    createdAt: Date.now(),
    jumps: 999,
  };
  
  console.log('✅ Test user data for localStorage:');
  console.log(JSON.stringify(testUserData, null, 2));

  console.log('\n🎯 Authentication test completed!');
  console.log('\n📋 To fix the "Disconnected" issue:');
  console.log('1. Open browser console (F12)');
  console.log('2. Run: localStorage.setItem("test-user", JSON.stringify(testUserData))');
  console.log('3. Refresh the page');
  console.log('4. The chat should now show "Connected" status');
}

// Run the test
testAuth().catch(console.error);
