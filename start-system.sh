#!/bin/bash

echo "🚀 ISP Billing Management System - Complete Startup"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB first."
    echo "   Visit: https://docs.mongodb.com/manual/installation/"
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Starting MongoDB..."
    mongod --fork --logpath /dev/null
    sleep 2
fi

echo "✅ Prerequisites check passed!"
echo ""

# Backend setup
echo "🔧 Setting up Backend..."
cd backend

if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your configuration before starting!"
    echo "   Key settings to configure:"
    echo "   - JWT_SECRET (use a strong, unique key)"
    echo "   - JWT_REFRESH_SECRET (use a different strong key)"
    echo "   - MONGODB_URI (if different from default)"
    echo ""
fi

if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

echo "✅ Backend setup complete!"
echo ""

# Frontend setup
echo "🎨 Setting up Frontend..."
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

if [ ! -f .env ]; then
    echo "📝 Creating frontend .env file..."
    echo "REACT_APP_API_URL=http://localhost:3000/api/v1" > .env
fi

echo "✅ Frontend setup complete!"
echo ""

# Start services
echo "🚀 Starting services..."
echo ""

echo "📱 Starting Backend (NestJS) on http://localhost:3000..."
cd ../backend
npm run start:dev &
BACKEND_PID=$!

echo "🌐 Starting Frontend (React) on http://localhost:3001..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "🎉 ISP Billing System is starting up!"
echo ""
echo "📊 Backend API: http://localhost:3000"
echo "🎨 Frontend App: http://localhost:3001"
echo "🔐 Default SuperAdmin: superadmin / superadmin123"
echo ""
echo "⚠️  Important: Change default credentials after first login!"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

# Trap Ctrl+C and cleanup
trap cleanup SIGINT

# Wait for both processes
wait