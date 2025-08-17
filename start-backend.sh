#!/bin/bash

echo "🚀 Starting ISP Billing System Backend..."
echo "=========================================="

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first."
    echo "   Run: mongod"
    exit 1
fi

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your configuration before starting!"
    echo "   Key settings to configure:"
    echo "   - JWT_SECRET (use a strong, unique key)"
    echo "   - JWT_REFRESH_SECRET (use a different strong key)"
    echo "   - MONGODB_URI (if different from default)"
    echo ""
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✅ Backend setup complete!"
echo "🚀 Starting NestJS application..."

# Start the application
npm run start:dev