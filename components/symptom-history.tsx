"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Calendar, Clock, TrendingUp, Download, Trash2, History, FileText } from "lucide-react"
import { format } from "date-fns"

interface HistoryEntry {
  id: string
  timestamp: number
  symptoms: string[]
  predictions: any[]
  patientInfo?: {
    age?: number
    gender?: string
  }
}

export function SymptomHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem('symptom-history')
      if (stored) {
        const parsed = JSON.parse(stored)
        setHistory(parsed.sort((a: HistoryEntry, b: HistoryEntry) => b.timestamp - a.timestamp))
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteEntry = (id: string) => {
    const updated = history.filter(entry => entry.id !== id)
    setHistory(updated)
    localStorage.setItem('symptom-history', JSON.stringify(updated))
  }

  const clearAll = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      setHistory([])
      localStorage.removeItem('symptom-history')
    }
  }

  const exportHistory = () => {
    const dataStr = JSON.stringify(history, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    const exportFileDefaultName = `symptom-history-${format(new Date(), 'yyyy-MM-dd')}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  if (isLoading) {
    return (
      <Card className="medical-card">
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="spinner-medical w-12 h-12 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading history...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (history.length === 0) {
    return (
      <Card className="medical-card card-hover border-2 border-[#E3F2FD]">
        <CardHeader className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700">
          <div className="flex items-center gap-3">
            <div className="pulse-medical">
              <History className="h-8 w-8 text-[#4FA9D0]" />
            </div>
            <div>
              <CardTitle className="text-2xl bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                Symptom History
              </CardTitle>
              <CardDescription className="text-base">
                Track your past symptom checks and predictions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-16 fade-in-up">
            <div className="pulse-medical inline-block mb-4">
              <Calendar className="h-16 w-16 text-[#4FA9D0] mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
              No History Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Your past symptom checks will appear here
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              Start by checking your symptoms to build your health history
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="medical-card card-hover border-2 border-[#E3F2FD]">
      <CardHeader className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="pulse-medical">
              <History className="h-8 w-8 text-[#4FA9D0]" />
            </div>
            <div>
              <CardTitle className="text-2xl bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] bg-clip-text text-transparent">
                Symptom History
              </CardTitle>
              <CardDescription className="text-base">
                {history.length} past check{history.length !== 1 ? 's' : ''} recorded
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportHistory}
              className="border-2 border-[#4FA9D0] hover:bg-[#E3F2FD] transition-all"
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearAll}
              className="border-2 border-[#FF4D4D] hover:bg-red-50 hover:text-[#FF4D4D] transition-all"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <Accordion type="single" collapsible className="space-y-3">
          {history.map((entry, index) => (
            <AccordionItem 
              key={entry.id} 
              value={entry.id} 
              className="medical-card border-2 border-[#E3F2FD] rounded-xl px-5 hover:border-[#4FA9D0] transition-all"
            >
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center justify-between w-full mr-4">
                  <div className="text-left flex items-center gap-3">
                    <div className="bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm">
                      #{history.length - index}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-gray-100">
                        Health Check #{history.length - index}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#4FA9D0]" />
                          {format(new Date(entry.timestamp), 'MMM dd, yyyy HH:mm')}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-[#4FA9D0]" />
                          {entry.symptoms.length} symptom{entry.symptoms.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  {entry.predictions.length > 0 && (
                    <Badge className="ml-auto mr-2 bg-gradient-to-r from-[#4FA9D0] to-[#1976D2] text-white border-none">
                      {entry.predictions[0].name}
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-5 pt-4 pb-2 border-t border-[#E3F2FD]">
                  {/* Patient Info */}
                  {entry.patientInfo && (
                    <div className="flex gap-4 text-sm bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700 p-3 rounded-lg">
                      {entry.patientInfo.age && (
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          Age: <span className="text-[#4FA9D0]">{entry.patientInfo.age}</span>
                        </span>
                      )}
                      {entry.patientInfo.gender && entry.patientInfo.gender !== 'prefer-not-to-say' && (
                        <span className="text-gray-700 dark:text-gray-300 font-medium capitalize">
                          Gender: <span className="text-[#4FA9D0]">{entry.patientInfo.gender}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Symptoms */}
                  <div>
                    <h4 className="font-semibold text-base mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#4FA9D0]" />
                      Symptoms Reported:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.symptoms.map((symptom, idx) => (
                        <Badge 
                          key={idx} 
                          className="bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-700 dark:to-gray-800 text-gray-700 dark:text-gray-200 border border-[#4FA9D0] px-3 py-1"
                        >
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Predictions */}
                  {entry.predictions.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-base mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-[#4FA9D0]" />
                        Top Predictions:
                      </h4>
                      <div className="space-y-3">
                        {entry.predictions.slice(0, 3).map((pred, idx) => (
                          <div 
                            key={idx} 
                            className="flex items-center justify-between p-4 bg-gradient-to-r from-[#E3F2FD] to-white dark:from-gray-800 dark:to-gray-700 rounded-xl border border-[#4FA9D0] card-hover"
                          >
                            <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{pred.name}</span>
                            <div className="flex items-center gap-3">
                              <Badge 
                                className={
                                  pred.severity === 'severe' ? 'bg-gradient-to-r from-red-100 to-red-50 text-red-700 border border-red-300' :
                                  pred.severity === 'moderate' ? 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-700 border border-yellow-300' :
                                  'bg-gradient-to-r from-green-100 to-green-50 text-green-700 border border-green-300'
                                }
                              >
                                {pred.severity}
                              </Badge>
                              <span className="text-sm font-bold text-[#4FA9D0]">{pred.confidence}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-4 border-t border-[#E3F2FD]">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEntry(entry.id)}
                      className="text-[#FF4D4D] hover:text-white hover:bg-[#FF4D4D] transition-all"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}

export function saveToHistory(symptoms: string[], predictions: any[], patientInfo?: any) {
  try {
    const stored = localStorage.getItem('symptom-history')
    const history: HistoryEntry[] = stored ? JSON.parse(stored) : []
    
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      symptoms,
      predictions,
      patientInfo
    }

    history.push(entry)
    
    // Keep only last 50 entries
    const trimmed = history.slice(-50)
    localStorage.setItem('symptom-history', JSON.stringify(trimmed))
  } catch (error) {
    console.error('Failed to save to history:', error)
  }
}
