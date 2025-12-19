
if [ ! -d "python-backend" ]; then
    echo "❌ python-backend directory not found!"
    echo "Please run this script from the project root directory."
    exit 1
fi

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $PYTHON_PID $NEXTJS_PID 2>/dev/null
    exit 0
}

trap cleanup INT TERM

# Start Python backend
echo "🐍 Starting Python Backend (port 5000)..."
cd python-backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "⚠️  Virtual environment not found. Running setup..."
    chmod +x setup.sh
    ./setup.sh
fi

# Activate virtual environment and start Flask
source venv/bin/activate
python app.py &
PYTHON_PID=$!
cd ..

sleep 3

# Start Next.js frontend
echo "⚛️  Starting Next.js Frontend (port 3000)..."
npm run dev &
NEXTJS_PID=$!

echo ""
echo "✅ Both servers started!"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔌 Backend API: http://localhost:5000"
echo "📊 Health Check: http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait
