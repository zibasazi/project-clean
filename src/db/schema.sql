// src/db/schema.sql
-- User Table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar TEXT,
  role TEXT NOT NULL,
  phone TEXT,
  createdAt INTEGER NOT NULL,
  bio TEXT,
  jumps INTEGER
);

-- Category Table
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  icon TEXT,
  parent TEXT,
  specificFields TEXT
);

-- Province, City, Neighborhood
CREATE TABLE provinces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE cities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  provinceId TEXT NOT NULL,
  FOREIGN KEY (provinceId) REFERENCES provinces(id)
);
CREATE TABLE neighborhoods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cityId TEXT NOT NULL,
  FOREIGN KEY (cityId) REFERENCES cities(id)
);

-- Ad Table
CREATE TABLE ads (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  userId TEXT NOT NULL,
  userName TEXT NOT NULL,
  username TEXT NOT NULL,
  avatarFallback TEXT,
  avatarImage TEXT,
  email TEXT,
  category TEXT NOT NULL,
  categoryPath TEXT NOT NULL,
  description TEXT,
  timestamp INTEGER NOT NULL,
  province TEXT,
  city TEXT,
  neighborhood TEXT,
  jumps INTEGER,
  status TEXT NOT NULL,
  specifics TEXT,
  images TEXT,
  views INTEGER,
  favorites TEXT,
  reports TEXT,
  comments TEXT,
  history TEXT,
  payments TEXT,
  FOREIGN KEY (userId) REFERENCES users(id)
);

-- سایر جداول (report, comment, notification, payment, ad_history, tag, settings, access, message, favorite, seo) مشابه مدل بالا قابل تعریف است.
