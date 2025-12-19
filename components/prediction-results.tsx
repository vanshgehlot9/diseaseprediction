"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DiseaseExplanation } from "./disease-explanation"
import { AlertTriangle, CheckCircle, AlertCircle, Activity, TrendingUp } from "lucide-react"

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
        return "bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-300"
      case "moderate":
        return "bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-300"
      case "severe":
        return "bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-300"
      default:
        return "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border-gray-300"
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

  // Filter and sort predictions to show only relevant ones
  const relevantPredictions = predictions
    .filter(p => p.confidence > 15 || (p.matchedSymptoms && p.matchedSymptoms.length > 0))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5); // Show top 5 max

  if (relevantPredictions.length === 0 && predictions.length > 0) {
    // If we filtered everything out but had some, show the top 1 anyway
    relevantPredictions.push(predictions.sort((a, b) => b.confidence - a.confidence)[0]);
  }

  if (relevantPredictions.length === 0) {
    return (
      <Card className="w-full medical-card">
        <CardContent className="pt-6">
          <p className="text-center text-[#4FA9D0] font-medium">No relevant predictions found based on your symptoms.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4 w-full fade-in-up">
      <Card className="medical-card card-hover bg-gradient-to-r from-[#E3F2FD] via-white to-[#E3F2FD] border-2 border-[#4FA9D0]">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="pulse-medical">
              <Activity className="h-8 w-8 text-[#4FA9D0]" />
            </div>
            <div>
              <CardTitle className="text-3xl bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                Diagnosis Results
              </CardTitle>
              <CardDescription className="text-base mt-1">
                Based on <strong>{selectedSymptoms.length}</strong> selected symptom(s)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <TrendingUp className="h-4 w-4 text-[#39B54A]" />
            <span>AI-powered analysis completed successfully</span>
          </div>
        </CardContent>
      </Card>

      {relevantPredictions.map((prediction, index) => (
        <div key={prediction.id} className="space-y-3 fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
          <Card className={`medical-card card-hover border-l-4 ${prediction.severity === 'severe' ? 'border-l-[#FF4D4D]' :
            prediction.severity === 'moderate' ? 'border-l-[#FBC02D]' :
              'border-l-[#39B54A]'
            }`}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className="bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white text-sm px-3 py-1">
                      #{index + 1}
                    </Badge>
                    <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                      {prediction.name}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-base leading-relaxed">{prediction.description}</CardDescription>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="text-right bg-gradient-to-br from-[#E3F2FD] to-white dark:from-gray-700 dark:to-gray-800 p-4 rounded-xl border border-[#4FA9D0]">
                    <div className="text-3xl font-bold bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                      {prediction.confidence}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">Match Rate</div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                {getSeverityIcon(prediction.severity)}
                <Badge className={`${getSeverityColor(prediction.severity)} border px-4 py-1.5 font-semibold`}>
                  {prediction.severity.charAt(0).toUpperCase() + prediction.severity.slice(1)} Severity
                </Badge>
              </div>

              {/* AI Recommendations */}
              {prediction.recommendations && prediction.recommendations.length > 0 && (
                <div className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700 border-2 border-[#4FA9D0] rounded-xl p-5">
                  <h4 className="font-semibold text-base text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-[#39B54A]" />
                    Recommendations:
                  </h4>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
                    {prediction.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span className="text-[#4FA9D0] font-bold">•</span>
                        <span className="leading-relaxed">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Urgent Care Warning */}
              {prediction.whenToSeeDoctorUrgent && (
                <div className="bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-800 border-2 border-[#FF4D4D] rounded-xl p-5 flex gap-3">
                  <AlertTriangle className="h-6 w-6 text-[#FF4D4D] flex-shrink-0" />
                  <div className="text-sm text-gray-800 dark:text-gray-200">
                    <strong className="text-[#FF4D4D]">Urgent:</strong> Consider seeking immediate medical attention for these symptoms.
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
