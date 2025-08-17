#!/bin/bash

echo "🎨 Starting ISP Billing System Frontend..."
echo "=========================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    echo "REACT_APP_API_URL=http://localhost:3000/api/v1" > .env
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✅ Frontend setup complete!"
echo "🚀 Starting React application..."

# Start the application
npm start