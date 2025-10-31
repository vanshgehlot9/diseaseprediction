"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface SymptomFormProps {
  onSubmit: (symptoms: string[]) => void
  isLoading?: boolean
}

export function SymptomForm({ onSubmit, isLoading = false }: SymptomFormProps) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [symptoms, setSymptoms] = useState<any[]>([])
  const [filteredSymptoms, setFilteredSymptoms] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoadingSymptoms, setIsLoadingSymptoms] = useState(true)

  useEffect(() => {
    // Fetch symptoms from the API which loads from CSV
    fetch('/api/symptoms')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.categorized) {
          // Convert categorized symptoms to flat list with categories
          const symptomList: any[] = []
          Object.entries(data.categorized).forEach(([category, symptoms]: [string, any]) => {
            (symptoms as string[]).forEach((symptom: string) => {
              symptomList.push({
                id: symptom, // Use the symptom name as ID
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
      const filtered = symptoms.filter((symptom) => symptom.name.toLowerCase().includes(searchTerm.toLowerCase()))
      setFilteredSymptoms(filtered)
    }
  }, [searchTerm, symptoms])

  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((s) => s !== symptomId) : [...prev, symptomId],
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedSymptoms.length > 0) {
      onSubmit(selectedSymptoms)
    }
  }

  const handleClear = () => {
    setSelectedSymptoms([])
    setSearchTerm("")
  }

  // Group symptoms by category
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
        <CardTitle className="text-2xl">Symptom Checker</CardTitle>
        <CardDescription>Select your symptoms to get a disease prediction</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Search Bar */}
          <div>
            <label className="block text-sm font-medium mb-2">Search Symptoms</label>
            <input
              type="text"
              placeholder="Search symptoms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Selected Symptoms */}
          {selectedSymptoms.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Selected Symptoms ({selectedSymptoms.length})</label>
              <div className="flex flex-wrap gap-2">
                {selectedSymptoms.map((symptomId) => {
                  const symptom = symptoms.find((s) => s.id === symptomId)
                  return (
                    <Badge
                      key={symptomId}
                      variant="default"
                      className="bg-red-500 hover:bg-red-600 cursor-pointer"
                      onClick={() => toggleSymptom(symptomId)}
                    >
                      {symptom?.name}
                      <span className="ml-1">×</span>
                    </Badge>
                  )
                })}
              </div>
            </div>
          )}

          {/* Symptoms Grid */}
          <div>
            <label className="block text-sm font-medium mb-3">Available Symptoms</label>
            {isLoadingSymptoms ? (
              <div className="text-center py-8 text-gray-500">Loading symptoms...</div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {searchTerm.trim() === "" ? (
                  Object.entries(groupedSymptoms).map(([category, categorySymptoms]) => (
                    <div key={category}>
                      <h3 className="text-sm font-semibold text-gray-600 capitalize mb-2">{category}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {(categorySymptoms as any[]).map((symptom: any) => (
                          <button
                            key={symptom.id}
                            type="button"
                            onClick={() => toggleSymptom(symptom.id)}
                            className={`p-2 rounded-lg border-2 transition-all text-sm font-medium ${
                              selectedSymptoms.includes(symptom.id)
                                ? "border-red-500 bg-red-50 text-red-700"
                                : "border-gray-200 bg-white text-gray-700 hover:border-red-300"
                            }`}
                          >
                            {symptom.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                ) : filteredSymptoms.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {filteredSymptoms.map((symptom) => (
                      <button
                        key={symptom.id}
                        type="button"
                        onClick={() => toggleSymptom(symptom.id)}
                        className={`p-2 rounded-lg border-2 transition-all text-sm font-medium ${
                          selectedSymptoms.includes(symptom.id)
                            ? "border-red-500 bg-red-50 text-red-700"
                            : "border-gray-200 bg-white text-gray-700 hover:border-red-300"
                        }`}
                      >
                        {symptom.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No symptoms found</p>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={selectedSymptoms.length === 0 || isLoading}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white"
            >
              {isLoading ? "Analyzing..." : "Get Prediction"}
            </Button>
            <Button type="button" variant="outline" onClick={handleClear} disabled={selectedSymptoms.length === 0}>
              Clear
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
