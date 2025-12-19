"use client"

import { useState, useEffect } from "react"
import { EnhancedSymptomForm, PatientInfo } from "@/components/enhanced-symptom-form"
import { PredictionResults } from "@/components/prediction-results"
import { SymptomHistory, saveToHistory } from "@/components/symptom-history"
import { BodyMap } from "@/components/body-map"
import { ExportPredictions } from "@/components/export-predictions"
import { ThemeToggle } from "@/components/theme-toggle"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Loader2, Sparkles, History, Activity, Heart, Stethoscope,
  Pill, TrendingUp, Shield, Menu, LayoutDashboard, User,
  Settings, Calendar, Bell, Search, ChevronRight, LogOut
} from "lucide-react"
import { format } from "date-fns"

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
  const [activeTab, setActiveTab] = useState("checker")
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [patientInfo, setPatientInfo] = useState<PatientInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState<string>("")

  useEffect(() => {
    setCurrentTime(format(new Date(), "EEEE, MMMM do, yyyy"))
  }, [])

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

  const handleBodyMapSymptom = async (symptom: string, location: string) => {
    console.log('Body map symptom selected:', symptom, 'at', location)
  }

  const handleBodyMapPredictions = async (symptoms: string[]) => {
    console.log('Getting predictions for body map symptoms:', symptoms)

    const patientData: PatientInfo = {
      symptoms: symptoms.map(s => ({
        name: s,
        severity: 'moderate',
        duration: '1-3 days'
      }))
    }

    await handlePredictionSubmit(patientData)
    setActiveTab("checker") // Switch to checker view to see results
  }

  const NavItem = ({ id, icon: Icon, label, description }: { id: string, icon: any, label: string, description?: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${activeTab === id
        ? "bg-gradient-to-r from-[#4FA9D0]/10 to-[#1976D2]/10 text-[#1976D2] dark:text-[#4FA9D0] border border-[#4FA9D0]/20"
        : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
        }`}
    >
      <div className={`p-2 rounded-lg transition-colors ${activeTab === id ? "bg-[#4FA9D0] text-white shadow-lg shadow-blue-500/20" : "bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700"
        }`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-left">
        <p className={`font-semibold text-sm ${activeTab === id ? "text-slate-900 dark:text-white" : ""}`}>
          {label}
        </p>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-500 hidden xl:block">
            {description}
          </p>
        )}
      </div>
      {activeTab === id && (
        <ChevronRight className="h-4 w-4 ml-auto text-[#4FA9D0]" />
      )}
    </button>
  )

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans selection:bg-[#4FA9D0]/20">
      {/* Sidebar */}
      <aside className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col z-20 hidden md:flex shadow-xl shadow-slate-200/50 dark:shadow-none">
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-[#4FA9D0] to-[#1976D2] p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
              <Stethoscope className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                HealthCare AI
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Medical Intelligence
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 p-4 space-y-6 overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Main Menu
            </p>
            <NavItem
              id="checker"
              icon={Activity}
              label="Symptom Checker"
              description="Analyze symptoms with AI"
            />
            <NavItem
              id="bodymap"
              icon={Heart}
              label="Interactive Body Map"
              description="Visual symptom selection"
            />
            <NavItem
              id="history"
              icon={History}
              label="Medical History"
              description="Past predictions & logs"
            />
          </div>

          <div className="space-y-2">
            <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Resources
            </p>
            <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all duration-200 group">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700">
                <Pill className="h-5 w-5" />
              </div>
              <span className="font-semibold text-sm">Medications</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all duration-200 group">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700">
                <Shield className="h-5 w-5" />
              </div>
              <span className="font-semibold text-sm">Emergency Info</span>
            </button>
          </div>
        </div>

        {/* User Profile / Bottom */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] flex items-center justify-center text-white font-bold shadow-md">
              G
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">Guest User</p>
              <p className="text-xs text-slate-500 truncate">Standard Access</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50/50 dark:bg-slate-950/50 relative">
        {/* Header */}
        <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {activeTab === 'checker' && 'Symptom Analysis'}
              {activeTab === 'bodymap' && 'Body Map Visualization'}
              {activeTab === 'history' && 'Medical History'}
            </h2>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{currentTime}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              {/* Search removed as requested */}
            </div>

            <Button variant="outline" size="icon" className="rounded-full border-slate-200 dark:border-slate-700">
              <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            </Button>

            <div className="md:hidden">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
          {activeTab === 'checker' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-full">
              {/* Left Panel - Form */}
              <div className="xl:col-span-5 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[#4FA9D0]" />
                      Input Symptoms
                    </h3>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      AI Enhanced
                    </Badge>
                  </div>
                  <div className="p-6">
                    <EnhancedSymptomForm
                      onSubmit={handlePredictionSubmit}
                      isLoading={isLoading}
                    />
                  </div>
                </div>
              </div>

              {/* Right Panel - Results */}
              <div className="xl:col-span-7 space-y-6">
                {isLoading && (
                  <Card className="border-none shadow-xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm h-full min-h-[400px]">
                    <CardContent className="flex flex-col items-center justify-center h-full py-12">
                      <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse" />
                        <div className="relative bg-white dark:bg-slate-800 p-6 rounded-full shadow-lg">
                          <Loader2 className="h-12 w-12 text-[#4FA9D0] animate-spin" />
                        </div>
                      </div>
                      <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mt-8">
                        Analyzing Health Data
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 mt-2 text-center max-w-sm">
                        Processing symptoms against medical database...
                      </p>
                    </CardContent>
                  </Card>
                )}

                {!isLoading && !error && predictions.length > 0 && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <PredictionResults predictions={predictions} selectedSymptoms={selectedSymptoms} />

                    <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Export Report</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Download your detailed health analysis</p>
                          </div>
                          <ExportPredictions
                            predictions={predictions}
                            symptoms={selectedSymptoms}
                            patientInfo={patientInfo}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {!isLoading && !error && predictions.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-8 rounded-full mb-6">
                      <Stethoscope className="h-16 w-16 text-[#4FA9D0]" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-3">
                      Ready to Analyze
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md text-lg leading-relaxed">
                      Select your symptoms in the form to receive a comprehensive AI-powered health analysis and recommendations.
                    </p>
                    <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-md">
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <Sparkles className="h-6 w-6 text-purple-500 mb-2" />
                        <p className="font-semibold text-sm">AI Powered</p>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <Shield className="h-6 w-6 text-green-500 mb-2" />
                        <p className="font-semibold text-sm">Private & Secure</p>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <Card className="border-red-200 bg-red-50 dark:bg-red-900/10">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                          <Shield className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-red-900 dark:text-red-200">Analysis Error</h3>
                          <p className="text-red-700 dark:text-red-300 mt-1">{error}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bodymap' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                <BodyMap
                  onSymptomSelect={handleBodyMapSymptom}
                  onGetPredictions={handleBodyMapPredictions}
                  isLoading={isLoading}
                />
              </div>
              <div className="lg:col-span-5 space-y-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-lg">
                  <CardContent className="pt-6">
                    <h3 className="text-xl font-bold mb-2">Interactive Body Map</h3>
                    <p className="text-blue-100">Click on body parts to quickly identify and select your symptoms.</p>
                  </CardContent>
                </Card>

                {/* Instructions or Quick Tips could go here */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-yellow-500" />
                    Quick Tips
                  </h4>
                  <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                    <li className="flex gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5" />
                      Rotate the model to see different angles
                    </li>
                    <li className="flex gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5" />
                      Click highlighted areas to see specific symptoms
                    </li>
                    <li className="flex gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5" />
                      Select multiple symptoms for better accuracy
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="max-w-5xl mx-auto">
              <SymptomHistory />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
