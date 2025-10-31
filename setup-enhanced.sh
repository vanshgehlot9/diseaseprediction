#!/bin/bash

echo "🚀 Enhanced Disease Prediction App - Setup Script"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo ""

# Check for .env.local
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating template..."
    cat > .env.local << EOL
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_firebase_database_url
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id
EOL
    echo "✅ .env.local template created. Please add your API keys."
    echo ""
else
    echo "✅ .env.local found"
    echo ""
fi

# Install dependencies
echo "📦 Installing dependencies..."
echo ""

if command -v pnpm &> /dev/null; then
    echo "Using pnpm..."
    pnpm install
elif command -v npm &> /dev/null; then
    echo "Using npm..."
    npm install --legacy-peer-deps
else
    echo "❌ No package manager found. Please install npm or pnpm."
    exit 1
fi

echo ""
echo "=================================================="
echo "✨ Setup Complete!"
echo "=================================================="
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Configure your .env.local file with API keys"
echo "   - Get Gemini API key: https://makersuite.google.com/app/apikey"
echo "   - Get Firebase config: https://console.firebase.google.com/"
echo ""
echo "2. (Optional) Replace the main page with enhanced version:"
echo "   mv app/page.tsx app/page-original.tsx"
echo "   mv app/enhanced-page.tsx app/page.tsx"
echo ""
echo "3. Start the development server:"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:3000"
echo ""
echo "📚 Documentation:"
echo "   - UPDATE_SUMMARY.md - What's new"
echo "   - ENHANCED_FEATURES.md - Feature guide"
echo "   - AI_IMPROVEMENTS.md - AI enhancements"
echo ""
echo "🎉 Ready to explore the enhanced features!"
echo ""
