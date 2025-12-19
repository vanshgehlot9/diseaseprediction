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
import { Mic, MicOff, Trash2, Info, Activity, User, Loader2 } from "lucide-react"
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
    <Card className="w-full border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#4FA9D0] to-[#1976D2]" />
      <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent flex items-center gap-2">
          <Activity className="h-6 w-6 text-[#4FA9D0]" />
          Symptom Analysis
        </CardTitle>
        <CardDescription className="text-slate-500 dark:text-slate-400">
          Enter your symptoms below for a comprehensive AI health assessment.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Demographics */}
          {/* Patient Demographics */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-700 transition-all hover:border-[#4FA9D0]/30">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg bg-[#4FA9D0]/10 text-[#4FA9D0]">
                <User className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-slate-700 dark:text-slate-200">
                Patient Details
              </h3>
              <Badge variant="secondary" className="ml-auto text-xs font-normal">Optional</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label htmlFor="age" className="text-slate-600 dark:text-slate-400">Age</Label>
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-200">{age} years</span>
                </div>
                <Slider
                  id="age"
                  min={1}
                  max={120}
                  step={1}
                  value={[age]}
                  onValueChange={(value) => setAge(value[0])}
                  className="py-2"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender" className="text-slate-600 dark:text-slate-400">Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger id="gender" className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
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
          {/* Tabs for different input methods */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <TabsTrigger
                value="select"
                className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-[#4FA9D0] data-[state=active]:shadow-sm transition-all duration-200"
              >
                Select Symptoms
              </TabsTrigger>
              <TabsTrigger
                value="describe"
                className="rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-[#4FA9D0] data-[state=active]:shadow-sm transition-all duration-200"
              >
                Describe Symptoms
              </TabsTrigger>
            </TabsList>

            <TabsContent value="select" className="space-y-4 mt-4">
              {/* Search Bar */}
              <div className="relative">
                <Label className="text-slate-600 dark:text-slate-400 mb-2 block">Search Symptoms</Label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Type to find symptoms (e.g., headache, fever)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:ring-[#4FA9D0] focus:border-[#4FA9D0]"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                  </div>
                </div>
              </div>

              {/* Selected Symptoms with Details */}
              {selectedSymptoms.size > 0 && (
                <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-xl p-4 border border-blue-100 dark:border-blue-900/30">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-blue-900 dark:text-blue-100 font-semibold flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      Selected Symptoms ({selectedSymptoms.size})
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClear}
                      className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/50"
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {Array.from(selectedSymptoms.entries()).map(([id, detail]) => (
                      <div key={id} className="group flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg border border-blue-100 dark:border-slate-700 shadow-sm transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800">
                        <div className="flex-1">
                          <div className="font-medium text-slate-800 dark:text-slate-200">{detail.name}</div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge variant="outline" className={`
                              ${detail.severity === 'severe' ? 'text-red-600 border-red-200 bg-red-50 dark:bg-red-900/20' :
                                detail.severity === 'moderate' ? 'text-amber-600 border-amber-200 bg-amber-50 dark:bg-amber-900/20' :
                                  'text-green-600 border-green-200 bg-green-50 dark:bg-green-900/20'}
                            `}>
                              {detail.severity}
                            </Badge>
                            <Badge variant="outline" className="text-slate-500 border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700">
                              {detail.duration}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSymptom(id)}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-opacity"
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
                <div className="p-5 bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-700 dark:to-gray-800 border-2 border-[#4FA9D0] rounded-xl space-y-4 shadow-lg">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-lg text-gray-800 dark:text-gray-100">Configure Symptom Details</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentSymptomConfig(null)}
                      className="hover:bg-red-100 hover:text-red-600"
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
                          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 capitalize mb-3 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#4FA9D0]"></div>
                            {category}
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            {(categorySymptoms as any[]).map((symptom: any) => (
                              <button
                                key={symptom.id}
                                type="button"
                                onClick={() => toggleSymptom(symptom.id)}
                                className={`p-3 rounded-xl border-2 transition-all text-sm font-medium shadow-sm hover:shadow-md ${selectedSymptoms.has(symptom.id)
                                    ? "bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white border-[#4FA9D0] scale-95"
                                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:border-[#4FA9D0]"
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
                            className={`p-3 rounded-xl border text-left transition-all duration-200 ${selectedSymptoms.has(symptom.id)
                                ? "bg-[#4FA9D0] text-white border-[#4FA9D0] shadow-md transform scale-[0.98]"
                                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#4FA9D0] hover:shadow-sm"
                              }`}
                          >
                            <span className="text-sm font-medium block truncate">{symptom.name}</span>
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
          {/* Action Buttons */}
          <div className="pt-4">
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] hover:from-[#4FA9D0] hover:to-[#1565C0] text-white text-lg py-6 rounded-xl font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-300"
              disabled={selectedSymptoms.size === 0 || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  <Activity className="mr-2 h-5 w-5" />
                  Generate Health Report
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
