"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Calendar, Clock, TrendingUp, Download, Trash2 } from "lucide-react"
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
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-gray-500">Loading history...</div>
        </CardContent>
      </Card>
    )
  }

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Symptom History</CardTitle>
          <CardDescription>Track your past symptom checks and predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No history yet</p>
            <p className="text-sm text-gray-500 mt-1">Your past symptom checks will appear here</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Symptom History</CardTitle>
            <CardDescription>{history.length} past check{history.length !== 1 ? 's' : ''}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportHistory}>
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={clearAll}>
              <Trash2 className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="space-y-2">
          {history.map((entry, index) => (
            <AccordionItem key={entry.id} value={entry.id} className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center justify-between w-full mr-4">
                  <div className="text-left">
                    <div className="font-medium">
                      Check #{history.length - index}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(entry.timestamp), 'MMM dd, yyyy HH:mm')}
                      </span>
                      <span>{entry.symptoms.length} symptom{entry.symptoms.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  {entry.predictions.length > 0 && (
                    <Badge variant="outline" className="ml-auto mr-2">
                      {entry.predictions[0].name}
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-2">
                  {/* Patient Info */}
                  {entry.patientInfo && (
                    <div className="flex gap-4 text-sm">
                      {entry.patientInfo.age && (
                        <span className="text-gray-600">Age: {entry.patientInfo.age}</span>
                      )}
                      {entry.patientInfo.gender && entry.patientInfo.gender !== 'prefer-not-to-say' && (
                        <span className="text-gray-600 capitalize">Gender: {entry.patientInfo.gender}</span>
                      )}
                    </div>
                  )}

                  {/* Symptoms */}
                  <div>
                    <h4 className="font-medium text-sm mb-2">Symptoms Reported:</h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.symptoms.map((symptom, idx) => (
                        <Badge key={idx} variant="secondary">
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Predictions */}
                  {entry.predictions.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Top Predictions:</h4>
                      <div className="space-y-2">
                        {entry.predictions.slice(0, 3).map((pred, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">{pred.name}</span>
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant="outline"
                                className={
                                  pred.severity === 'severe' ? 'border-red-500 text-red-700' :
                                  pred.severity === 'moderate' ? 'border-yellow-500 text-yellow-700' :
                                  'border-green-500 text-green-700'
                                }
                              >
                                {pred.severity}
                              </Badge>
                              <span className="text-sm font-medium">{pred.confidence}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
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
