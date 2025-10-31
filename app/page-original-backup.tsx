"use client"

import { useState } from "react"
import { SymptomForm } from "@/components/symptom-form"
import { PredictionResults } from "@/components/prediction-results"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface Prediction {
  id: string
  name: string
  confidence: number
  severity: string
  description: string
  recommendations?: string[]
  whenToSeeDoctorUrgent?: boolean
  category?: string
  matchedSymptoms?: string[]
}

export default function Home() {
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePredictionSubmit = async (symptoms: string[]) => {
    setIsLoading(true)
    setError(null)
    setSelectedSymptoms(symptoms)

    try {
      console.log('Submitting prediction for symptoms:', symptoms)
      
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          userId: "guest",
          useAI: true,
        }),
      })

      const data = await response.json()
      console.log('Prediction API response:', data)

      if (!response.ok) {
        throw new Error(data.error || data.details || "Failed to get predictions")
      }

      if (data.predictions && Array.isArray(data.predictions)) {
        setPredictions(data.predictions)
        console.log('Predictions set:', data.predictions.length, 'results')
      } else {
        throw new Error("Invalid response format")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to process prediction. Please try again."
      setError(errorMessage)
      console.error('Prediction error:', err)
      setPredictions([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-white to-red-50">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">Disease Predictor</h1>
          <p className="text-lg text-gray-600">AI-powered symptom analysis and disease prediction</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Left Column - Form */}
          <div className="lg:col-span-1">
            <SymptomForm onSubmit={handlePredictionSubmit} isLoading={isLoading} />
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            {isLoading && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-3" />
                  <p className="text-gray-600">Analyzing your symptoms...</p>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card className="bg-red-50 border-red-200">
                <CardContent className="pt-6">
                  <p className="text-red-800">{error}</p>
                </CardContent>
              </Card>
            )}

            {!isLoading && !error && (
              <PredictionResults predictions={predictions} selectedSymptoms={selectedSymptoms} />
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500 border-t border-gray-200 pt-8">
          <p>
          </p>
        </div>
      </div>
    </main>
  )
}
