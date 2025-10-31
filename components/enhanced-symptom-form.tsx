"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mic, MicOff, Trash2, Info } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export interface SymptomDetail {
  name: string
  severity: 'mild' | 'moderate' | 'severe'
  duration: string
}

export interface PatientInfo {
  age?: number
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say'
  symptoms: SymptomDetail[]
}

interface EnhancedSymptomFormProps {
  onSubmit: (data: PatientInfo) => void
  isLoading?: boolean
}

export function EnhancedSymptomForm({ onSubmit, isLoading = false }: EnhancedSymptomFormProps) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<Map<string, SymptomDetail>>(new Map())
  const [symptoms, setSymptoms] = useState<any[]>([])
  const [filteredSymptoms, setFilteredSymptoms] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoadingSymptoms, setIsLoadingSymptoms] = useState(true)
  const [age, setAge] = useState<number>(30)
  const [gender, setGender] = useState<string>('prefer-not-to-say')
  const [isListening, setIsListening] = useState(false)
  const [nlInput, setNlInput] = useState('')
  const [activeTab, setActiveTab] = useState('select')
  const [currentSymptomConfig, setCurrentSymptomConfig] = useState<{
    symptomId: string
    severity: 'mild' | 'moderate' | 'severe'
    duration: string
  } | null>(null)

  useEffect(() => {
    fetch('/api/symptoms')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.categorized) {
          const symptomList: any[] = []
          Object.entries(data.categorized).forEach(([category, symptoms]: [string, any]) => {
            (symptoms as string[]).forEach((symptom: string) => {
              symptomList.push({
                id: symptom,
                name: symptom,
                category: category
              })
            })
          })
          setSymptoms(symptomList)
          setFilteredSymptoms(symptomList)
        }
        setIsLoadingSymptoms(false)
      })
      .catch(err => {
        console.error('Failed to load symptoms:', err)
        setIsLoadingSymptoms(false)
      })
  }, [])

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredSymptoms(symptoms)
    } else {
      const filtered = symptoms.filter((symptom) => 
        symptom.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredSymptoms(filtered)
    }
  }, [searchTerm, symptoms])

  const addSymptom = (symptomId: string, severity: 'mild' | 'moderate' | 'severe', duration: string) => {
    const symptom = symptoms.find(s => s.id === symptomId)
    if (symptom) {
      const newMap = new Map(selectedSymptoms)
      newMap.set(symptomId, {
        name: symptom.name,
        severity,
        duration
      })
      setSelectedSymptoms(newMap)
      setCurrentSymptomConfig(null)
    }
  }

  const removeSymptom = (symptomId: string) => {
    const newMap = new Map(selectedSymptoms)
    newMap.delete(symptomId)
    setSelectedSymptoms(newMap)
  }

  const toggleSymptom = (symptomId: string) => {
    if (selectedSymptoms.has(symptomId)) {
      removeSymptom(symptomId)
    } else {
      // Show configuration for new symptom
      setCurrentSymptomConfig({
        symptomId,
        severity: 'moderate',
        duration: '1-3 days'
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedSymptoms.size > 0) {
      const patientInfo: PatientInfo = {
        age,
        gender: gender as any,
        symptoms: Array.from(selectedSymptoms.values())
      }
      onSubmit(patientInfo)
    }
  }

  const handleClear = () => {
    setSelectedSymptoms(new Map())
    setSearchTerm("")
    setCurrentSymptomConfig(null)
  }

  const handleVoiceInput = async () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }

    if (isListening) {
      setIsListening(false)
      return
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setNlInput(prev => prev + ' ' + transcript)
    }

    recognition.start()
  }

  const processNaturalLanguage = async () => {
    if (!nlInput.trim()) return

    try {
      const response = await fetch('/api/extract-symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: nlInput })
      })

      const data = await response.json()
      if (data.symptoms && Array.isArray(data.symptoms)) {
        // Add extracted symptoms
        data.symptoms.forEach((symptom: any) => {
          const matchingSymptom = symptoms.find(s => 
            s.name.toLowerCase() === symptom.name.toLowerCase()
          )
          if (matchingSymptom) {
            addSymptom(matchingSymptom.id, symptom.severity || 'moderate', symptom.duration || '1-3 days')
          }
        })
        setNlInput('')
        setActiveTab('select')
      }
    } catch (error) {
      console.error('Failed to process natural language:', error)
    }
  }

  const groupedSymptoms = symptoms.reduce(
    (acc, symptom) => {
      if (!acc[symptom.category]) {
        acc[symptom.category] = []
      }
      acc[symptom.category].push(symptom)
      return acc
    },
    {} as Record<string, any[]>,
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Enhanced Symptom Checker</CardTitle>
        <CardDescription>Provide detailed symptom information for better predictions</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Demographics */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-sm">Patient Information (Optional)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age: {age}</Label>
                <Slider
                  id="age"
                  min={1}
                  max={120}
                  step={1}
                  value={[age]}
                  onValueChange={(value) => setAge(value[0])}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger id="gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Tabs for different input methods */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="select">Select Symptoms</TabsTrigger>
              <TabsTrigger value="describe">Describe Symptoms</TabsTrigger>
            </TabsList>

            <TabsContent value="select" className="space-y-4 mt-4">
              {/* Search Bar */}
              <div>
                <Label>Search Symptoms</Label>
                <Input
                  type="text"
                  placeholder="Search symptoms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-1"
                />
              </div>

              {/* Selected Symptoms with Details */}
              {selectedSymptoms.size > 0 && (
                <div>
                  <Label>Selected Symptoms ({selectedSymptoms.size})</Label>
                  <div className="space-y-2 mt-2">
                    {Array.from(selectedSymptoms.entries()).map(([id, detail]) => (
                      <div key={id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{detail.name}</div>
                          <div className="text-xs text-gray-600 mt-1">
                            <span className={`inline-block px-2 py-0.5 rounded ${
                              detail.severity === 'severe' ? 'bg-red-100 text-red-800' :
                              detail.severity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {detail.severity}
                            </span>
                            <span className="ml-2">{detail.duration}</span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSymptom(id)}
                          className="ml-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Symptom Configuration Modal */}
              {currentSymptomConfig && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold">Configure Symptom</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentSymptomConfig(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                  
                  <div>
                    <Label>Severity</Label>
                    <Select
                      value={currentSymptomConfig.severity}
                      onValueChange={(value: any) =>
                        setCurrentSymptomConfig({ ...currentSymptomConfig, severity: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mild">Mild - Barely noticeable</SelectItem>
                        <SelectItem value="moderate">Moderate - Noticeable discomfort</SelectItem>
                        <SelectItem value="severe">Severe - Significant impact</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Duration</Label>
                    <Select
                      value={currentSymptomConfig.duration}
                      onValueChange={(value) =>
                        setCurrentSymptomConfig({ ...currentSymptomConfig, duration: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="less than 24 hours">Less than 24 hours</SelectItem>
                        <SelectItem value="1-3 days">1-3 days</SelectItem>
                        <SelectItem value="3-7 days">3-7 days</SelectItem>
                        <SelectItem value="1-2 weeks">1-2 weeks</SelectItem>
                        <SelectItem value="2-4 weeks">2-4 weeks</SelectItem>
                        <SelectItem value="more than a month">More than a month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="button"
                    onClick={() =>
                      addSymptom(
                        currentSymptomConfig.symptomId,
                        currentSymptomConfig.severity,
                        currentSymptomConfig.duration
                      )
                    }
                    className="w-full"
                  >
                    Add Symptom
                  </Button>
                </div>
              )}

              {/* Symptoms Grid */}
              <div>
                <Label>Available Symptoms</Label>
                {isLoadingSymptoms ? (
                  <div className="text-center py-8 text-gray-500">Loading symptoms...</div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto mt-2">
                    {searchTerm.trim() === "" ? (
                      Object.entries(groupedSymptoms).map(([category, categorySymptoms]) => (
                        <div key={category}>
                          <h3 className="text-sm font-semibold text-gray-600 capitalize mb-2">{category}</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {(categorySymptoms as any[]).map((symptom: any) => (
                              <button
                                key={symptom.id}
                                type="button"
                                onClick={() => toggleSymptom(symptom.id)}
                                className={`p-2 rounded-lg border-2 transition-all text-sm font-medium ${
                                  selectedSymptoms.has(symptom.id)
                                    ? "bg-red-500 text-white border-red-600"
                                    : "bg-white text-gray-700 border-gray-300 hover:border-red-400"
                                }`}
                              >
                                {symptom.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {filteredSymptoms.map((symptom) => (
                          <button
                            key={symptom.id}
                            type="button"
                            onClick={() => toggleSymptom(symptom.id)}
                            className={`p-2 rounded-lg border-2 transition-all text-sm font-medium ${
                              selectedSymptoms.has(symptom.id)
                                ? "bg-red-500 text-white border-red-600"
                                : "bg-white text-gray-700 border-gray-300 hover:border-red-400"
                            }`}
                          >
                            {symptom.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="describe" className="space-y-4 mt-4">
              <div>
                <Label>Describe Your Symptoms</Label>
                <p className="text-sm text-gray-600 mb-2">
                  Tell us what you're feeling in your own words. Our AI will extract relevant symptoms.
                </p>
                <Textarea
                  placeholder="e.g., I've been having a terrible headache for 2 days, feeling nauseous, and my throat is sore..."
                  value={nlInput}
                  onChange={(e) => setNlInput(e.target.value)}
                  rows={6}
                  className="resize-none"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleVoiceInput}
                  className="flex-1"
                >
                  {isListening ? (
                    <>
                      <MicOff className="mr-2 h-4 w-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Voice Input
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={processNaturalLanguage}
                  disabled={!nlInput.trim()}
                  className="flex-1"
                >
                  Extract Symptoms
                </Button>
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-red-500 hover:bg-red-600"
              disabled={selectedSymptoms.size === 0 || isLoading}
            >
              {isLoading ? "Analyzing..." : "Get Predictions"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClear} 
              disabled={selectedSymptoms.size === 0}
            >
              Clear All
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
