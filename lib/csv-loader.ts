import fs from 'fs'
import path from 'path'
import Papa from 'papaparse'

export interface DiseaseData {
  disease: string
  symptoms: string[]
  severity: string
  category: string
}

// Load and parse CSV data
export function loadSymptomData(): DiseaseData[] {
  const csvPath = path.join(process.cwd(), 'public', 'symptoms.csv')
  const csvContent = fs.readFileSync(csvPath, 'utf-8')
  
  const parsed = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
  })

  const diseases: DiseaseData[] = []

  parsed.data.forEach((row: any) => {
    const symptoms: string[] = []
    
    // Extract all symptoms (symptom_1 to symptom_10)
    for (let i = 1; i <= 10; i++) {
      const symptom = row[`symptom_${i}`]
      if (symptom && symptom.trim()) {
        symptoms.push(symptom.trim())
      }
    }

    if (row.disease && symptoms.length > 0) {
      diseases.push({
        disease: row.disease,
        symptoms,
        severity: row.severity || 'moderate',
        category: row.category || 'General',
      })
    }
  })

  return diseases
}

// Get all unique symptoms from CSV
export function getAllUniqueSymptoms(): string[] {
  const diseases = loadSymptomData()
  const symptomsSet = new Set<string>()
  
  diseases.forEach(disease => {
    disease.symptoms.forEach(symptom => {
      symptomsSet.add(symptom)
    })
  })
  
  return Array.from(symptomsSet).sort()
}

// Predict disease based on symptoms (traditional algorithm)
export interface PredictionResult {
  disease: string
  confidence: number
  severity: string
  category: string
  matchedSymptoms: string[]
}

export function predictDiseaseFromCSV(selectedSymptoms: string[]): PredictionResult[] {
  if (selectedSymptoms.length === 0) {
    return []
  }

  const diseases = loadSymptomData()
  const predictions: PredictionResult[] = []

  diseases.forEach(disease => {
    const matchedSymptoms = disease.symptoms.filter(symptom =>
      selectedSymptoms.some(selected => 
        symptom.toLowerCase().includes(selected.toLowerCase()) ||
        selected.toLowerCase().includes(symptom.toLowerCase())
      )
    )

    if (matchedSymptoms.length > 0) {
      // Calculate confidence: weighted by both coverage and precision
      const coverage = matchedSymptoms.length / disease.symptoms.length
      const precision = matchedSymptoms.length / selectedSymptoms.length
      const confidence = ((coverage * 0.6) + (precision * 0.4)) * 100

      predictions.push({
        disease: disease.disease,
        confidence: Math.round(confidence),
        severity: disease.severity,
        category: disease.category,
        matchedSymptoms,
      })
    }
  })

  // Sort by confidence and return top predictions
  return predictions
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5)
}

// Group symptoms by category
export function getSymptomsByCategory(): Record<string, string[]> {
  const diseases = loadSymptomData()
  const categorized: Record<string, Set<string>> = {}

  diseases.forEach(disease => {
    if (!categorized[disease.category]) {
      categorized[disease.category] = new Set()
    }
    disease.symptoms.forEach(symptom => {
      categorized[disease.category].add(symptom)
    })
  })

  // Convert Sets to Arrays
  const result: Record<string, string[]> = {}
  Object.entries(categorized).forEach(([category, symptoms]) => {
    result[category] = Array.from(symptoms).sort()
  })

  return result
}
