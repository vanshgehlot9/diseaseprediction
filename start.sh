#!/bin/bash

# 🚀 Quick Start Script - Disease Prediction App
# This script sets up and runs your Python ML backend + Next.js frontend

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                                                                ║"
echo "║   🏥 Disease Prediction App - Quick Start                     ║"
echo "║   Python ML Backend + Beautiful Medical UI                    ║"
echo "║                                                                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if we're in the right directory
if [ ! -d "python-backend" ]; then
    echo "❌ Error: python-backend directory not found!"
    echo "Please run this script from the project root directory."
    exit 1
fi

echo "📍 Current Directory: $(pwd)"
echo ""

# Step 1: Setup Python Backend
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 1: Setting up Python Backend"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd python-backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "🔧 Virtual environment not found. Running setup..."
    chmod +x setup.sh
    ./setup.sh
    
    if [ $? -ne 0 ]; then
        echo "❌ Setup failed! Please check the errors above."
        exit 1
    fi
else
    echo "✅ Virtual environment already exists"
fi

# Check for .env file
if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  WARNING: .env file not found!"
    echo ""
    echo "Creating .env from template..."
    cp .env.example .env
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "⚠️  ACTION REQUIRED:"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "1. Get a FREE Gemini API key from:"
    echo "   👉 https://makersuite.google.com/app/apikey"
    echo ""
    echo "2. Edit python-backend/.env file"
    echo "   👉 nano python-backend/.env"
    echo ""
    echo "3. Add your API key:"
    echo "   GEMINI_API_KEY=your_key_here"
    echo ""
    echo "4. Re-run this script: ./start.sh"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    exit 1
fi

# Check if GEMINI_API_KEY is set
source .env
if [ -z "$GEMINI_API_KEY" ] || [ "$GEMINI_API_KEY" = "your_gemini_api_key_here" ]; then
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "⚠️  GEMINI API KEY NOT CONFIGURED!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "Please add your Gemini API key to: python-backend/.env"
    echo ""
    echo "1. Get FREE key: https://makersuite.google.com/app/apikey"
    echo "2. Edit file: nano python-backend/.env"
    echo "3. Replace: GEMINI_API_KEY=your_actual_key_here"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    exit 1
fi

echo "✅ Gemini API key configured"
echo ""

cd ..

# Step 2: Install Frontend Dependencies
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 2: Checking Frontend Dependencies"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ ! -d "node_modules" ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install
    
    if [ $? -ne 0 ]; then
        echo "❌ npm install failed!"
        exit 1
    fi
else
    echo "✅ Node modules already installed"
fi

echo ""

# Step 3: Start Both Servers
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 3: Starting Servers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $PYTHON_PID $NEXTJS_PID 2>/dev/null
    exit 0
}

trap cleanup INT TERM

# Start Python backend
echo "🐍 Starting Python Backend..."
cd python-backend
source venv/bin/activate
python app.py > ../backend.log 2>&1 &
PYTHON_PID=$!
cd ..

# Wait for backend to start
echo "   Waiting for backend to initialize..."
sleep 5

# Check if backend started successfully
if ! kill -0 $PYTHON_PID 2>/dev/null; then
    echo "❌ Backend failed to start! Check backend.log for errors."
    cat backend.log
    exit 1
fi

echo "   ✅ Backend running on http://localhost:5000"
echo ""

# Start Next.js frontend
echo "⚛️  Starting Next.js Frontend..."
npm run dev > frontend.log 2>&1 &
NEXTJS_PID=$!

# Wait for frontend to start
echo "   Waiting for frontend to initialize..."
sleep 5

# Check if frontend started successfully
if ! kill -0 $NEXTJS_PID 2>/dev/null; then
    echo "❌ Frontend failed to start! Check frontend.log for errors."
    cat frontend.log
    exit 1
fi

echo "   ✅ Frontend running on http://localhost:3000"
echo ""

# Success message
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ ALL SYSTEMS RUNNING!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 Open your browser:"
echo "   👉 http://localhost:3000"
echo ""
echo "🔌 API Backend:"
echo "   👉 http://localhost:5000"
echo "   👉 http://localhost:5000/health (health check)"
echo ""
echo "🤖 ML Models Active:"
echo "   ✅ Decision Tree Classifier"
echo "   ✅ Random Forest Classifier"
echo "   ✅ Logical Reasoning Engine"
echo "   ✅ Gemini AI Integration"
echo ""
echo "📊 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop both servers:"
echo "   Press Ctrl+C"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Wait for both processes
wait
