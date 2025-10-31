"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"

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
    <Card>
      <CardHeader>
        <CardTitle>Interactive Body Map</CardTitle>
        <CardDescription>Select a body region to see common symptoms</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedRegion || 'overview'} onValueChange={setSelectedRegion}>
          <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-1 h-auto">
            <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
            {Object.entries(bodyRegions).map(([key, region]) => (
              <TabsTrigger key={key} value={key} className="text-xs">
                {region.name.split(' ')[0]}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Click on a body region above to see symptoms related to that area.
              </p>
              
              {/* Simple Body Diagram */}
              <div className="relative mx-auto" style={{ width: '280px', height: '400px' }}>
                <svg viewBox="0 0 280 400" className="w-full h-full">
                  {/* Head */}
                  <circle 
                    cx="140" 
                    cy="40" 
                    r="35" 
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('head')}
                  />
                  
                  {/* Neck */}
                  <rect 
                    x="120" 
                    y="70" 
                    width="40" 
                    height="30" 
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('neck')}
                  />
                  
                  {/* Chest */}
                  <rect 
                    x="95" 
                    y="100" 
                    width="90" 
                    height="80" 
                    rx="10"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('chest')}
                  />
                  
                  {/* Abdomen */}
                  <rect 
                    x="100" 
                    y="180" 
                    width="80" 
                    height="70" 
                    rx="10"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('abdomen')}
                  />
                  
                  {/* Left Arm */}
                  <rect 
                    x="50" 
                    y="100" 
                    width="35" 
                    height="120" 
                    rx="15"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('arms')}
                  />
                  
                  {/* Right Arm */}
                  <rect 
                    x="195" 
                    y="100" 
                    width="35" 
                    height="120" 
                    rx="15"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('arms')}
                  />
                  
                  {/* Left Leg */}
                  <rect 
                    x="100" 
                    y="250" 
                    width="30" 
                    height="130" 
                    rx="10"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('legs')}
                  />
                  
                  {/* Right Leg */}
                  <rect 
                    x="150" 
                    y="250" 
                    width="30" 
                    height="130" 
                    rx="10"
                    fill="#e0e0e0" 
                    stroke="#666" 
                    strokeWidth="2"
                    className="cursor-pointer hover:fill-red-200 transition-colors"
                    onClick={() => handleRegionClick('legs')}
                  />
                  
                  {/* Labels */}
                  <text x="140" y="45" textAnchor="middle" fontSize="10" fill="#333">Head</text>
                  <text x="140" y="140" textAnchor="middle" fontSize="10" fill="#333">Chest</text>
                  <text x="140" y="215" textAnchor="middle" fontSize="10" fill="#333">Abdomen</text>
                </svg>
              </div>
            </div>
          </TabsContent>

          {Object.entries(bodyRegions).map(([key, region]) => (
            <TabsContent key={key} value={key} className="mt-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">{region.name}</h3>
                <p className="text-sm text-gray-600">Common symptoms in this area:</p>
                <div className="grid grid-cols-2 gap-2">
                  {region.symptoms.map((symptom) => (
                    <button
                      key={symptom}
                      onClick={() => handleSymptomClick(symptom)}
                      className={`p-3 rounded-lg border-2 text-left text-sm font-medium transition-all ${
                        selectedSymptoms.has(symptom)
                          ? 'bg-red-500 text-white border-red-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-red-400 dark:bg-gray-800 dark:text-gray-200'
                      }`}
                    >
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {selectedSymptoms.size > 0 && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <p className="text-sm font-medium mb-2">Selected: {selectedSymptoms.size} symptom(s)</p>
            <div className="flex flex-wrap gap-2">
              {Array.from(selectedSymptoms).map((symptom) => (
                <Badge key={symptom} variant="default" className="bg-red-500">
                  {symptom}
                </Badge>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleGetPredictions}
                disabled={isLoading || selectedSymptoms.size === 0}
                className="flex-1 bg-red-500 hover:bg-red-600"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Get Predictions'
                )}
              </Button>
              <Button
                onClick={handleClearAll}
                variant="outline"
                disabled={isLoading}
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
