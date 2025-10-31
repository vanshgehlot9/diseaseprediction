"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertTriangle, CheckCircle, XCircle, Plus, X } from "lucide-react"

interface MedicationInteractionProps {
  predictions: any[]
}

export function MedicationInteraction({ predictions }: MedicationInteractionProps) {
  const [medications, setMedications] = useState<string[]>([])
  const [currentMed, setCurrentMed] = useState('')
  const [interactions, setInteractions] = useState<any>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addMedication = () => {
    if (currentMed.trim() && !medications.includes(currentMed.trim())) {
      setMedications([...medications, currentMed.trim()])
      setCurrentMed('')
      setInteractions(null)
      setError(null)
    }
  }

  const removeMedication = (med: string) => {
    setMedications(medications.filter(m => m !== med))
    setInteractions(null)
    setError(null)
  }

  const checkInteractions = async () => {
    if (medications.length === 0 || predictions.length === 0) return

    setIsChecking(true)
    setError(null)
    try {
      console.log('Checking interactions for:', {
        medications,
        conditions: predictions.map(p => p.name)
      })

      const response = await fetch('/api/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications,
          conditions: predictions.map(p => p.name)
        })
      })

      if (!response.ok) {
        throw new Error('Failed to check interactions')
      }

      const data = await response.json()
      console.log('Interaction results:', data)
      setInteractions(data)
    } catch (error) {
      console.error('Failed to check interactions:', error)
      setError(error instanceof Error ? error.message : 'Failed to check interactions')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Medication Interaction Checker</CardTitle>
        <CardDescription>
          Check potential interactions between your medications and predicted conditions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Medication */}
        <div className="space-y-2">
          <Label htmlFor="medication">Current Medications</Label>
          <div className="flex gap-2">
            <Input
              id="medication"
              placeholder="Enter medication name..."
              value={currentMed}
              onChange={(e) => setCurrentMed(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addMedication()}
            />
            <Button onClick={addMedication} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Medication List */}
        {medications.length > 0 && (
          <div className="space-y-2">
            <Label>Your Medications ({medications.length})</Label>
            <div className="flex flex-wrap gap-2">
              {medications.map((med) => (
                <Badge key={med} variant="secondary" className="pl-3 pr-1 py-1">
                  {med}
                  <button
                    onClick={() => removeMedication(med)}
                    className="ml-2 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Check Button */}
        <Button
          onClick={checkInteractions}
          disabled={medications.length === 0 || predictions.length === 0 || isChecking}
          className="w-full bg-red-500 hover:bg-red-600"
        >
          {isChecking ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing Interactions...
            </>
          ) : (
            'Check for Interactions'
          )}
        </Button>

        {/* Error Display */}
        {error && (
          <Alert className="border-red-200 bg-red-50">
            <XCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Predicted Conditions Display */}
        {predictions.length > 0 && (
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm font-medium mb-2">Analyzing against predicted conditions:</p>
            <div className="flex flex-wrap gap-2">
              {predictions.slice(0, 3).map((pred, idx) => (
                <Badge key={idx} variant="outline">
                  {pred.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {interactions && !error && (
          <div className="space-y-3 pt-4 border-t">
            <h3 className="font-semibold flex items-center gap-2">
              Interaction Analysis Results
              {interactions.hasInteractions === false && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  Safe
                </Badge>
              )}
            </h3>
            
            {interactions.hasInteractions === false ? (
              <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800 dark:text-green-300">
                  <strong>Good news!</strong> No significant interactions detected between your medications ({medications.join(', ')}) and the predicted conditions.
                </AlertDescription>
              </Alert>
            ) : interactions.interactions && interactions.interactions.length > 0 ? (
              <div className="space-y-3">
                {interactions.interactions.map((interaction: any, idx: number) => (
                  <Alert 
                    key={idx}
                    className={
                      interaction.severity === 'high' 
                        ? 'border-red-200 bg-red-50 dark:bg-red-900/20'
                        : interaction.severity === 'moderate'
                        ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20'
                        : 'border-blue-200 bg-blue-50 dark:bg-blue-900/20'
                    }
                  >
                    <AlertTriangle className={`h-4 w-4 ${
                      interaction.severity === 'high' ? 'text-red-600' :
                      interaction.severity === 'moderate' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`} />
                    <AlertDescription className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {interaction.medication} ↔ {interaction.condition}
                        </span>
                        <Badge 
                          variant="outline"
                          className={
                            interaction.severity === 'high' ? 'border-red-300 text-red-700' :
                            interaction.severity === 'moderate' ? 'border-yellow-300 text-yellow-700' :
                            'border-blue-300 text-blue-700'
                          }
                        >
                          {interaction.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm">{interaction.description}</p>
                      {interaction.recommendation && (
                        <div className="text-sm mt-2 p-2 bg-white dark:bg-gray-800 rounded border-l-2 border-current">
                          <strong>Recommendation:</strong> {interaction.recommendation}
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            ) : (
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                <AlertDescription className="text-blue-800 dark:text-blue-300">
                  Analysis complete. {interactions.generalAdvice || 'Please consult your healthcare provider for personalized advice.'}
                </AlertDescription>
              </Alert>
            )}

            {/* General Advice */}
            {interactions.generalAdvice && (
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                <AlertDescription className="text-blue-800 dark:text-blue-300">
                  <strong>General Advice:</strong> {interactions.generalAdvice}
                </AlertDescription>
              </Alert>
            )}

            {/* Disclaimer */}
            <Alert className="border-gray-200 bg-gray-50 dark:bg-gray-800">
              <AlertDescription className="text-sm text-gray-700 dark:text-gray-300">
                <strong>⚠️ Important Disclaimer:</strong> This is an AI-generated analysis for informational purposes only. 
                It should not replace professional medical advice. <strong>Always consult with your doctor or pharmacist</strong> about 
                medication interactions before making any changes to your treatment.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
