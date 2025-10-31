"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, Loader2 } from "lucide-react"

interface DiseaseExplanationProps {
  disease: string
  symptoms: string[]
  confidence: number
}

export function DiseaseExplanation({ disease, symptoms, confidence }: DiseaseExplanationProps) {
  const [explanation, setExplanation] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGetExplanation = async () => {
    setIsLoading(true)
    setError(null)

    try {
      console.log('Fetching explanation for:', disease, 'with symptoms:', symptoms)
      
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disease,
          symptoms,
        }),
      })

      const data = await response.json()
      console.log('Explanation API response:', data)

      if (!response.ok) {
        throw new Error(data.error || data.details || "Failed to get explanation")
      }

      if (data.explanation) {
        setExplanation(data.explanation)
      } else {
        throw new Error("No explanation received from server")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate explanation. Please try again."
      setError(errorMessage)
      console.error('Explanation error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">{disease}</CardTitle>
        <CardDescription>Confidence: {confidence}%</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!explanation ? (
          <Button onClick={handleGetExplanation} disabled={isLoading} className="w-full bg-red-500 hover:bg-red-600">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Explanation...
              </>
            ) : (
              "Get AI Explanation"
            )}
          </Button>
        ) : (
          <div className="space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 whitespace-pre-wrap">{explanation}</div>
            </div>
            <Button onClick={() => setExplanation(null)} variant="outline" className="w-full">
              Clear Explanation
            </Button>
          </div>
        )}

        {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
      </CardContent>
    </Card>
  )
}
