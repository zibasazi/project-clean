#!/bin/bash

echo "🚀 Starting Firebase Emulator Suite..."

# Kill any existing emulator processes
pkill -f "firebase.*emulators:start" 2>/dev/null || true

# Start Firebase Emulators
firebase emulators:start --import=./emulator-data --export-on-exit=./emulator-data

echo "✅ Firebase Emulator Suite started!"
echo "🌐 Emulator UI: http://localhost:4000"
echo "🔐 Auth Emulator: http://localhost:9099"
echo "📄 Firestore Emulator: http://localhost:8080"
echo "🗃️ Database Emulator: http://localhost:9000"
echo "📁 Storage Emulator: http://localhost:9199"
