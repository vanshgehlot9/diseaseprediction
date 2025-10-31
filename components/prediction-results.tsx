"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DiseaseExplanation } from "./disease-explanation"
import { AlertTriangle, CheckCircle, AlertCircle } from "lucide-react"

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

interface PredictionResultsProps {
  predictions: Prediction[]
  selectedSymptoms: string[]
}

export function PredictionResults({ predictions, selectedSymptoms }: PredictionResultsProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "mild":
        return "bg-green-100 text-green-800"
      case "moderate":
        return "bg-yellow-100 text-yellow-800"
      case "severe":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "mild":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "moderate":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
      case "severe":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      default:
        return null
    }
  }

  if (predictions.length === 0) {
    return (
      <Card className="w-full bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <p className="text-center text-blue-800">No predictions found. Please select at least one symptom.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4 w-full">
      <Card className="bg-gradient-to-r from-red-50 to-white border-red-200">
        <CardHeader>
          <CardTitle className="text-2xl">Prediction Results</CardTitle>
          <CardDescription>Based on {selectedSymptoms.length} selected symptom(s)</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
          </p>
        </CardContent>
      </Card>

      {predictions.map((prediction, index) => (
        <div key={prediction.id} className="space-y-3">
          <Card className="border-l-4 border-l-red-500">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-gray-500">#{index + 1}</span>
                    <CardTitle className="text-xl">{prediction.name}</CardTitle>
                  </div>
                  <CardDescription>{prediction.description}</CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-600">{prediction.confidence}%</div>
                    <div className="text-xs text-gray-500">Confidence</div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                {getSeverityIcon(prediction.severity)}
                <Badge className={getSeverityColor(prediction.severity)}>
                  {prediction.severity.charAt(0).toUpperCase() + prediction.severity.slice(1)} Severity
                </Badge>
              </div>

              {/* AI Recommendations */}
              {prediction.recommendations && prediction.recommendations.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-sm text-blue-900 mb-2">Recommendations:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    {prediction.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span>•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Urgent Care Warning */}
              {prediction.whenToSeeDoctorUrgent && (
                <div className="bg-red-50 border border-red-300 rounded-lg p-4 flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="text-sm text-red-800">
                    <strong>Urgent:</strong> Consider seeking immediate medical attention for these symptoms.
                  </div>
                </div>
              )}

              <DiseaseExplanation
                disease={prediction.name}
                symptoms={selectedSymptoms}
                confidence={prediction.confidence}
              />
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  )
}
