import { NextRequest, NextResponse } from 'next/server'

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'

export async function GET() {
  try {
    const response = await fetch(`${PYTHON_BACKEND_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        {
          status: 'unhealthy',
          backend: 'unreachable',
          message: 'Python backend returned an error'
        },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json({
      status: 'healthy',
      backend: 'connected',
      backendHealth: data
    })
    
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        backend: 'disconnected',
        error: 'Python backend is not running',
        message: 'Please start the backend: cd python-backend && source venv/bin/activate && python app.py'
      },
      { status: 503 }
    )
  }
}
