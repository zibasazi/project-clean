#!/bin/bash

echo "🔥 Starting development with Firebase Emulators..."

# Load emulator environment variables
export NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
export NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=localhost:9099
export NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST=localhost:8080
export NEXT_PUBLIC_FIREBASE_DATABASE_EMULATOR_HOST=localhost:9000
export NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST=localhost:9199

echo "🌐 Environment set for Firebase Emulators"

# Start Firebase Emulators in background
firebase emulators:start --import=./emulator-data --export-on-exit=./emulator-data &
EMULATOR_PID=$!

echo "⏳ Waiting for emulators to start..."
sleep 5

# Start Next.js dev server
echo "🚀 Starting Next.js development server..."
npm run dev

# Cleanup: Stop emulators when dev server stops
trap "kill $EMULATOR_PID 2>/dev/null || true" EXIT
