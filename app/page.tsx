"use client"

import { useState } from "react"
import { SymptomForm } from "@/components/symptom-form"
import { EnhancedSymptomForm, PatientInfo } from "@/components/enhanced-symptom-form"
import { PredictionResults } from "@/components/prediction-results"
import { SymptomHistory, saveToHistory } from "@/components/symptom-history"
import { BodyMap } from "@/components/body-map"
import { ExportPredictions } from "@/components/export-predictions"
import { ThemeToggle } from "@/components/theme-toggle"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, History, Activity } from "lucide-react"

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
  const [patientInfo, setPatientInfo] = useState<PatientInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [useEnhancedForm, setUseEnhancedForm] = useState(true)

  const handlePredictionSubmit = async (data: PatientInfo) => {
    setIsLoading(true)
    setError(null)
    
    const symptoms = data.symptoms.map(s => s.name)
    setSelectedSymptoms(symptoms)
    setPatientInfo(data)

    try {
      console.log('Submitting enhanced prediction:', data)
      
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          userId: "guest",
          useAI: true,
          patientInfo: {
            age: data.age,
            gender: data.gender,
            symptomDetails: data.symptoms
          }
        }),
      })

      const responseData = await response.json()
      console.log('Prediction API response:', responseData)

      if (!response.ok) {
        throw new Error(responseData.error || responseData.details || "Failed to get predictions")
      }

      if (responseData.predictions && Array.isArray(responseData.predictions)) {
        setPredictions(responseData.predictions)
        
        // Save to history
        saveToHistory(symptoms, responseData.predictions, {
          age: data.age,
          gender: data.gender
        })
        
        console.log('Predictions set:', responseData.predictions.length, 'results')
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

  // Legacy handler for old symptom form
  const handleLegacySubmit = async (symptoms: string[]) => {
    const patientData: PatientInfo = {
      symptoms: symptoms.map(s => ({
        name: s,
        severity: 'moderate',
        duration: '1-3 days'
      }))
    }
    await handlePredictionSubmit(patientData)
  }

  const handleBodyMapSymptom = async (symptom: string, location: string) => {
    console.log('Body map symptom selected:', symptom, 'at', location)
    // Just log for now, actual prediction happens via handleBodyMapPredictions
  }

  const handleBodyMapPredictions = async (symptoms: string[]) => {
    console.log('Getting predictions for body map symptoms:', symptoms)
    
    // Create a PatientInfo object with the selected symptoms
    const patientData: PatientInfo = {
      symptoms: symptoms.map(s => ({
        name: s,
        severity: 'moderate',
        duration: '1-3 days'
      }))
    }
    
    // Trigger prediction
    await handlePredictionSubmit(patientData)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-white to-red-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8 text-center relative">
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-center gap-3 mb-2">
            <Activity className="h-10 w-10 text-red-500" />
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
              Disease Predictor
            </h1>
            <Sparkles className="h-8 w-8 text-yellow-500" />
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            AI-powered symptom analysis with enhanced features
          </p>
          <div className="flex justify-center gap-2 mt-3">
            <Badge variant="secondary">✨ Voice Input</Badge>
            <Badge variant="secondary">📊 History Tracking</Badge>
            <Badge variant="secondary"> Export Reports</Badge>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="checker" className="max-w-7xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="checker">
              <Activity className="h-4 w-4 mr-2" />
              Symptom Checker
            </TabsTrigger>
            <TabsTrigger value="bodymap">
              <Activity className="h-4 w-4 mr-2" />
              Body Map
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="h-4 w-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checker">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Enhanced Form */}
              <div className="lg:col-span-1">
                <EnhancedSymptomForm 
                  onSubmit={handlePredictionSubmit} 
                  isLoading={isLoading} 
                />
              </div>

              {/* Right Column - Results */}
              <div className="lg:col-span-2 space-y-6">
                {isLoading && (
                  <Card className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                    <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-3" />
                      <p className="text-gray-600 dark:text-gray-300">Analyzing your symptoms with AI...</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">This may take a few moments</p>
                    </CardContent>
                  </Card>
                )}

                {error && (
                  <Card className="bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
                    <CardContent className="pt-6">
                      <p className="text-red-800 dark:text-red-300">{error}</p>
                    </CardContent>
                  </Card>
                )}

                {!isLoading && !error && predictions.length > 0 && (
                  <>
                    <PredictionResults predictions={predictions} selectedSymptoms={selectedSymptoms} />
                    
                    {/* Export Options */}
                    <Card>
                      <CardContent className="pt-6">
                        <ExportPredictions 
                          predictions={predictions}
                          symptoms={selectedSymptoms}
                          patientInfo={patientInfo}
                        />
                      </CardContent>
                    </Card>
                  </>
                )}

                {!isLoading && !error && predictions.length === 0 && (
                  <Card className="bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                    <CardContent className="pt-6 py-12 text-center">
                      <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 dark:text-gray-300">
                        Select your symptoms to get AI-powered predictions
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="bodymap">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BodyMap 
                onSymptomSelect={handleBodyMapSymptom}
                onGetPredictions={handleBodyMapPredictions}
                isLoading={isLoading}
              />
              <div className="space-y-6">
                {isLoading && (
                  <Card className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                    <CardContent className="pt-6 flex flex-col items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-3" />
                      <p className="text-gray-600 dark:text-gray-300">Analyzing symptoms...</p>
                    </CardContent>
                  </Card>
                )}

                {error && (
                  <Card className="bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
                    <CardContent className="pt-6">
                      <p className="text-red-800 dark:text-red-300">{error}</p>
                    </CardContent>
                  </Card>
                )}

                {!isLoading && !error && predictions.length > 0 && (
                  <>
                    <PredictionResults predictions={predictions} selectedSymptoms={selectedSymptoms} />
                    <Card>
                      <CardContent className="pt-6">
                        <ExportPredictions 
                          predictions={predictions}
                          symptoms={selectedSymptoms}
                          patientInfo={patientInfo}
                        />
                      </CardContent>
                    </Card>
                  </>
                )}

                {!isLoading && !error && predictions.length === 0 && (
                  <Card className="bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                    <CardContent className="pt-6 py-12 text-center">
                      <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 dark:text-gray-300">
                        Select symptoms from the body map and click "Get Predictions"
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <div className="max-w-4xl mx-auto">
              <SymptomHistory />
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-8">
          <p className="mb-2">
            <strong>Disclaimer:</strong> This tool is for informational purposes only and does not constitute medical advice.
          </p>
          <p>
            Always consult with a qualified healthcare professional for proper diagnosis and treatment.
          </p>
        </div>
      </div>
    </main>
  )
}
