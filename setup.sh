#!/bin/bash

# Disease Prediction App - Quick Setup Script
# This script will help you get started quickly

echo "🏥 Disease Prediction App Setup"
echo "================================"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "❌ Error: .env.local file not found!"
    echo "Please create .env.local with your Gemini API key"
    exit 1
fi

# Check if GEMINI_API_KEY is set
if grep -q "your_gemini_api_key_here" .env.local; then
    echo "⚠️  Warning: You need to add your Gemini API key to .env.local"
    echo ""
    echo "Steps:"
    echo "1. Visit: https://makersuite.google.com/app/apikey"
    echo "2. Create a new API key"
    echo "3. Replace 'your_gemini_api_key_here' in .env.local"
    echo ""
    read -p "Do you want to continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "✅ Environment variables configured"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install --legacy-peer-deps

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update Firebase database rules (see SETUP.md)"
echo "2. Add your Gemini API key to .env.local (if not done)"
echo "3. Run: npm run dev"
echo "4. Open: http://localhost:3000"
echo ""
echo "📚 For detailed instructions, see README.md or SETUP.md"
