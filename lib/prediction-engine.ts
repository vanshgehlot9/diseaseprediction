import symptomDiseaseData from "@/public/symptom-disease.json"

interface PredictionResult {
  id: string
  name: string
  confidence: number
  severity: string
  description: string
}

export function predictDisease(selectedSymptoms: string[]): PredictionResult[] {
  if (selectedSymptoms.length === 0) {
    return []
  }

  const scores: { [key: string]: PredictionResult } = {}

  // Calculate match score for each disease
  symptomDiseaseData.diseases.forEach((disease) => {
    const matchedSymptoms = disease.symptoms.filter((symptom) => selectedSymptoms.includes(symptom))

    // Calculate confidence based on symptom overlap
    const confidence = (matchedSymptoms.length / disease.symptoms.length) * 100

    // Only include diseases with at least 40% confidence
    if (confidence >= 40) {
      scores[disease.id] = {
        id: disease.id,
        name: disease.name,
        confidence: Math.round(confidence),
        severity: disease.severity,
        description: disease.description,
      }
    }
  })

  // Convert to array and sort by confidence
  const results = Object.values(scores)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5) // Return top 5 predictions

  return results
}

export function getDiseaseById(diseaseId: string) {
  return symptomDiseaseData.diseases.find((d) => d.id === diseaseId)
}

export function getAllSymptoms() {
  return symptomDiseaseData.symptoms
}
