"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Heart, Activity, User, MapPin } from "lucide-react"

interface BodyMapProps {
  onSymptomSelect: (symptom: string, location: string) => void
  onGetPredictions?: (symptoms: string[]) => void
  isLoading?: boolean
}

const bodyRegions = {
  head: {
    name: "Head & Face",
    symptoms: ["Headache", "Migraine", "Dizziness", "Eye pain", "Ear pain", "Facial pain", "Jaw pain"]
  },
  neck: {
    name: "Neck & Throat",
    symptoms: ["Sore throat", "Neck pain", "Swollen lymph nodes", "Difficulty swallowing", "Stiff neck"]
  },
  chest: {
    name: "Chest",
    symptoms: ["Chest pain", "Cough", "Shortness of breath", "Wheezing", "Rapid heartbeat", "Palpitations"]
  },
  abdomen: {
    name: "Abdomen",
    symptoms: ["Abdominal pain", "Nausea", "Vomiting", "Diarrhea", "Constipation", "Bloating", "Loss of appetite"]
  },
  back: {
    name: "Back",
    symptoms: ["Back pain", "Lower back pain", "Upper back pain", "Muscle ache"]
  },
  arms: {
    name: "Arms & Hands",
    symptoms: ["Arm pain", "Numbness in arm", "Tingling in hands", "Joint pain", "Swelling"]
  },
  legs: {
    name: "Legs & Feet",
    symptoms: ["Leg pain", "Swollen legs", "Numbness in leg", "Foot pain", "Joint pain"]
  },
  skin: {
    name: "Skin (General)",
    symptoms: ["Rash", "Itching", "Skin redness", "Hives", "Dry skin", "Sweating"]
  }
}

export function BodyMap({ onSymptomSelect, onGetPredictions, isLoading = false }: BodyMapProps) {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null)
  const [selectedSymptoms, setSelectedSymptoms] = useState<Set<string>>(new Set())

  const handleRegionClick = (region: string) => {
    setSelectedRegion(region)
  }

  const handleSymptomClick = (symptom: string) => {
    const location = selectedRegion || 'general'
    onSymptomSelect(symptom, location)
    
    const newSelected = new Set(selectedSymptoms)
    if (newSelected.has(symptom)) {
      newSelected.delete(symptom)
    } else {
      newSelected.add(symptom)
    }
    setSelectedSymptoms(newSelected)
  }

  const handleGetPredictions = () => {
    if (onGetPredictions && selectedSymptoms.size > 0) {
      onGetPredictions(Array.from(selectedSymptoms))
    }
  }

  const handleClearAll = () => {
    setSelectedSymptoms(new Set())
  }

  return (
    <Card className="medical-card card-hover border-2 border-[#E3F2FD]">
      <CardHeader className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700">
        <div className="flex items-center gap-3">
          <div className="pulse-medical">
            <User className="h-8 w-8 text-[#4FA9D0]" />
          </div>
          <div>
            <CardTitle className="text-2xl bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
              Interactive Body Map
            </CardTitle>
            <CardDescription className="text-base">
              Select body regions and identify your symptoms
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedRegion || 'overview'} onValueChange={setSelectedRegion}>
          <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-1 h-auto bg-white dark:bg-gray-800 p-2 rounded-xl border border-[#E3F2FD]">
            <TabsTrigger 
              value="overview" 
              className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#4FA9D0] data-[state=active]:to-[#1976D2] data-[state=active]:text-white rounded-lg"
            >
              Overview
            </TabsTrigger>
            {Object.entries(bodyRegions).map(([key, region]) => (
              <TabsTrigger 
                key={key} 
                value={key} 
                className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#4FA9D0] data-[state=active]:to-[#1976D2] data-[state=active]:text-white rounded-lg"
              >
                {region.name.split(' ')[0]}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="mt-6 fade-in-up">
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700 p-4 rounded-xl border border-[#4FA9D0]">
                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#4FA9D0]" />
                  Click on a body region above to see symptoms related to that area.
                </p>
              </div>
              
              {/* Body Region Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(bodyRegions).map(([key, region]) => (
                  <button
                    key={key}
                    onClick={() => handleRegionClick(key)}
                    className="p-6 bg-gradient-to-br from-white to-[#E3F2FD] dark:from-gray-800 dark:to-gray-700 rounded-xl border-2 border-[#E3F2FD] hover:border-[#4FA9D0] hover:shadow-lg transition-all duration-300 text-center group"
                  >
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                      {key === 'head' && '👤'}
                      {key === 'neck' && '🦴'}
                      {key === 'chest' && '🫁'}
                      {key === 'abdomen' && '🤰'}
                      {key === 'back' && '🔙'}
                      {key === 'arms' && '💪'}
                      {key === 'legs' && '🦵'}
                      {key === 'skin' && '🩹'}
                    </div>
                    <div className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                      {region.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {region.symptoms.length} symptoms
                    </div>
                  </button>
                ))}
              </div>
              
              {/* Simple Body Diagram */}
              <div className="relative mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl border-2 border-[#E3F2FD]" style={{ maxWidth: '320px' }}>
                <svg viewBox="0 0 280 420" className="w-full h-full">
                  {/* Head */}
                  <circle 
                    cx="140" 
                    cy="35" 
                    r="30" 
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('head')}
                  />
                  <text x="140" y="40" textAnchor="middle" fontSize="11" fill="#1976D2" fontWeight="600">Head</text>
                  
                  {/* Neck */}
                  <rect 
                    x="122" 
                    y="65" 
                    width="36" 
                    height="25" 
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('neck')}
                  />
                  <text x="140" y="80" textAnchor="middle" fontSize="9" fill="#1976D2" fontWeight="600">Neck</text>
                  
                  {/* Left Arm */}
                  <rect 
                    x="65" 
                    y="95" 
                    width="22" 
                    height="110" 
                    rx="12"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('arms')}
                  />
                  
                  {/* Right Arm */}
                  <rect 
                    x="193" 
                    y="95" 
                    width="22" 
                    height="110" 
                    rx="12"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('arms')}
                  />
                  <text x="76" y="155" textAnchor="middle" fontSize="9" fill="#1976D2" fontWeight="600">Arm</text>
                  <text x="204" y="155" textAnchor="middle" fontSize="9" fill="#1976D2" fontWeight="600">Arm</text>
                  
                  {/* Chest */}
                  <rect 
                    x="95" 
                    y="90" 
                    width="90" 
                    height="60" 
                    rx="10"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('chest')}
                  />
                  <text x="140" y="125" textAnchor="middle" fontSize="11" fill="#1976D2" fontWeight="600">Chest</text>
                  
                  {/* Abdomen */}
                  <rect 
                    x="100" 
                    y="150" 
                    width="80" 
                    height="60" 
                    rx="8"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('abdomen')}
                  />
                  <text x="140" y="185" textAnchor="middle" fontSize="11" fill="#1976D2" fontWeight="600">Abdomen</text>
                  
                  {/* Left Leg */}
                  <rect 
                    x="105" 
                    y="210" 
                    width="32" 
                    height="140" 
                    rx="12"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('legs')}
                  />
                  
                  {/* Right Leg */}
                  <rect 
                    x="143" 
                    y="210" 
                    width="32" 
                    height="140" 
                    rx="12"
                    fill="#B3E5FC" 
                    stroke="#4FA9D0" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-[#4FA9D0] transition-all"
                    onClick={() => handleRegionClick('legs')}
                  />
                  <text x="140" y="285" textAnchor="middle" fontSize="11" fill="#1976D2" fontWeight="600">Legs</text>
                </svg>
              </div>
            </div>
          </TabsContent>

          {Object.entries(bodyRegions).map(([key, region]) => (
            <TabsContent key={key} value={key} className="mt-6 fade-in-up">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-[#4FA9D0]" />
                  <h3 className="font-bold text-xl bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                    {region.name}
                  </h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Select symptoms you're experiencing in this area:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {region.symptoms.map((symptom) => (
                    <button
                      key={symptom}
                      onClick={() => handleSymptomClick(symptom)}
                      className={`p-4 rounded-xl border-2 text-left text-sm font-medium transition-all shadow-sm hover:shadow-md ${
                        selectedSymptoms.has(symptom)
                          ? 'bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white border-[#4FA9D0] scale-95'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-[#4FA9D0] dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        {symptom}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {selectedSymptoms.size > 0 && (
          <div className="mt-6 pt-6 border-t-2 border-[#E3F2FD] space-y-4 fade-in-up">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-[#4FA9D0]" />
              <p className="text-base font-semibold text-gray-700 dark:text-gray-200">
                Selected: {selectedSymptoms.size} symptom(s)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from(selectedSymptoms).map((symptom) => (
                <Badge 
                  key={symptom} 
                  className="bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white px-3 py-1.5 text-sm hover:shadow-lg transition-all"
                >
                  {symptom}
                </Badge>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleGetPredictions}
                disabled={isLoading || selectedSymptoms.size === 0}
                className="flex-1 btn-medical-primary text-lg py-6 rounded-xl font-semibold shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Activity className="mr-2 h-5 w-5" />
                    Get AI Predictions
                  </>
                )}
              </Button>
              <Button
                onClick={handleClearAll}
                variant="outline"
                disabled={isLoading}
                className="px-6 py-6 rounded-xl border-2 border-[#4FA9D0] hover:bg-red-50 hover:border-[#FF4D4D] hover:text-[#FF4D4D] transition-all"
              >
                Clear All
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
