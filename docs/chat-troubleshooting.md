# راهنمای رفع مشکلات چت و ارتباط

## مشکلات رایج و راه‌حل‌ها

### 1. خطای "دسترسی رد شد" (Permission Denied)

**علت:** قوانین امنیتی Firebase Realtime Database
**راه‌حل:**
- اطمینان از ورود کاربر به سیستم
- بررسی قوانین امنیتی در `database.rules.json`
- پاک کردن کش مرورگر و ورود مجدد

### 2. عدم اتصال به سرور چت

**علت:** مشکلات شبکه یا Firebase
**راه‌حل:**
- بررسی اتصال اینترنت
- استفاده از دکمه "تلاش مجدد"
- بررسی وضعیت Firebase Console

### 3. پیام‌ها ارسال نمی‌شوند

**علت:** مشکلات در تابع `sendMessage`
**راه‌حل:**
- بررسی validation پیام
- اطمینان از وجود `conversationId` معتبر
- بررسی قوانین امنیتی

### 4. آپلود فایل با خطا مواجه می‌شود

**علت:** محدودیت‌های حجم یا نوع فایل
**راه‌حل:**
- بررسی حجم فایل (حداکثر 10MB)
- اطمینان از نوع فایل مجاز
- فشرده‌سازی تصاویر

### 5. تماس‌های صوتی/تصویری کار نمی‌کند

**علت:** مشکلات WebRTC یا دسترسی دوربین/میکروفون
**راه‌حل:**
- اجازه دسترسی به دوربین و میکروفون
- استفاده از HTTPS
- بررسی تنظیمات STUN/TURN servers

## بررسی‌های اولیه

### 1. بررسی وضعیت اتصال
```javascript
// در کنسول مرورگر
firebase.database().ref('.info/connected').on('value', (snapshot) => {
  console.log('Connected:', snapshot.val());
});
```

### 2. بررسی قوانین امنیتی
```javascript
// تست خواندن
firebase.database().ref('conversations').once('value')
  .then(snapshot => console.log('Read success'))
  .catch(error => console.error('Read failed:', error));
```

### 3. بررسی آپلود فایل
```javascript
// تست آپلود
const file = new File(['test'], 'test.txt', { type: 'text/plain' });
const storageRef = firebase.storage().ref('test/test.txt');
storageRef.put(file)
  .then(snapshot => console.log('Upload success'))
  .catch(error => console.error('Upload failed:', error));
```

## تنظیمات پیشنهادی

### 1. قوانین امنیتی بهینه
```json
{
  "rules": {
    "conversations": {
      "$conversationId": {
        ".read": "auth != null && data.child('participantIds').child(auth.uid).exists()",
        ".write": "auth != null && (!data.exists() || data.child('participantIds').child(auth.uid).exists())"
      }
    }
  }
}
```

### 2. تنظیمات WebRTC
```javascript
const configuration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};
```

### 3. محدودیت‌های آپلود
```javascript
const uploadLimits = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'video/mp4'],
  maxImageDimension: 1920
};
```

## لاگ‌گیری و دیباگ

### 1. فعال‌سازی لاگ‌های Firebase
```javascript
// در development
firebase.database().setLoggingEnabled(true);
```

### 2. مانیتورینگ اتصال
```javascript
const connectedRef = firebase.database().ref('.info/connected');
connectedRef.on('value', (snap) => {
  if (snap.val() === true) {
    console.log('Connected to Firebase');
  } else {
    console.log('Disconnected from Firebase');
  }
});
```

### 3. مانیتورینگ خطاها
```javascript
firebase.database().ref().on('value', (snapshot) => {
  // Success
}, (error) => {
  console.error('Database error:', error);
});
```

## بهینه‌سازی عملکرد

### 1. محدود کردن تعداد پیام‌های بارگذاری شده
```javascript
const messagesQuery = query(
  ref(rtdb, `messages/${conversationId}`),
  orderByChild('timestamp'),
  limitToLast(50)
);
```

### 2. استفاده از pagination
```javascript
const loadMoreMessages = async (lastMessageKey: string) => {
  const query = ref(rtdb, `messages/${conversationId}`);
  const messagesQuery = query(
    query,
    orderByChild('timestamp'),
    endBefore(lastMessageKey),
    limitToLast(20)
  );
};
```

### 3. فشرده‌سازی تصاویر
```javascript
const compressImage = async (file: File) => {
  const options = {
    maxSizeMB: 2,
    maxWidthOrHeight: 1920,
    useWebWorker: true
  };
  return await imageCompression(file, options);
};
```

## نکات مهم

1. **همیشه از HTTPS استفاده کنید** - WebRTC فقط در HTTPS کار می‌کند
2. **قوانین امنیتی را تست کنید** - قبل از deploy قوانین را بررسی کنید
3. **خطاها را مدیریت کنید** - همیشه try-catch استفاده کنید
4. **عملکرد را مانیتور کنید** - از Firebase Analytics استفاده کنید
5. **backup بگیرید** - داده‌های مهم را backup کنید

## منابع مفید

- [Firebase Realtime Database Documentation](https://firebase.google.com/docs/database)
- [WebRTC Documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [Firebase Security Rules](https://firebase.google.com/docs/database/security)
- [Image Compression](https://www.npmjs.com/package/browser-image-compression) 