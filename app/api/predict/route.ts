import { type NextRequest, NextResponse } from "next/server"
import { predictDiseaseFromCSV } from "@/lib/csv-loader"
import { predictWithGemini, type GeminiPrediction } from "@/lib/gemini-ai"
import { database } from "@/lib/firebase"
import { ref, push, set } from "firebase/database"

// Normalize predictions to a consistent format
function normalizePredictions(predictions: any[], source: 'csv' | 'gemini') {
  return predictions.map((p, index) => {
    if (source === 'gemini') {
      // GeminiPrediction format
      return {
        id: p.disease.toLowerCase().replace(/\s+/g, '_'),
        name: p.disease,
        confidence: p.confidence,
        severity: p.severity,
        description: p.description,
        recommendations: p.recommendations,
        whenToSeeDoctorUrgent: p.whenToSeeDoctorUrgent,
      }
    } else {
      // CSV PredictionResult format
      return {
        id: p.disease.toLowerCase().replace(/\s+/g, '_'),
        name: p.disease,
        confidence: p.confidence,
        severity: p.severity,
        description: `Category: ${p.category}. Matched symptoms: ${p.matchedSymptoms.join(', ')}`,
        category: p.category,
        matchedSymptoms: p.matchedSymptoms,
      }
    }
  })
}

export async function POST(request: NextRequest) {
  try {
    const { symptoms, userId, useAI = true } = await request.json()

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return NextResponse.json({ error: "Invalid symptoms provided" }, { status: 400 })
    }

    console.log('Predict API called with:', { symptoms, userId, useAI })

    // Get initial predictions from CSV database
    const csvPredictions = predictDiseaseFromCSV(symptoms)
    console.log('CSV predictions:', csvPredictions.length)

    let finalPredictions: any[] = normalizePredictions(csvPredictions, 'csv')
    let source = 'csv-database'

    // Enhance predictions with Gemini AI if requested and API key is available
    if (useAI && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      try {
        console.log('Using Gemini AI for predictions...')
        const aiPredictions = await predictWithGemini(symptoms, csvPredictions)
        finalPredictions = normalizePredictions(aiPredictions, 'gemini')
        source = 'gemini-ai'
        console.log('Gemini AI predictions generated successfully')
      } catch (aiError) {
        console.warn("AI prediction failed, using CSV predictions:", aiError)
        // Continue with CSV predictions if AI fails
      }
    } else {
      console.log('Using CSV predictions only')
    }

    // Store prediction in Firebase (optional - don't fail if it errors)
    if (userId) {
      try {
        const predictionsRef = ref(database, `predictions/${userId}`)
        const newPredictionRef = push(predictionsRef)
        await set(newPredictionRef, {
          symptoms,
          predictions: finalPredictions,
          timestamp: new Date().toISOString(),
          aiEnhanced: source === 'gemini-ai',
        })
      } catch (firebaseError) {
        console.warn("Failed to save to Firebase:", firebaseError)
        // Continue anyway - prediction still works without saving
      }
    }

    return NextResponse.json({
      success: true,
      predictions: finalPredictions,
      timestamp: new Date().toISOString(),
      aiEnhanced: source === 'gemini-ai',
      source,
    })
  } catch (error) {
    console.error("Prediction error:", error)
    return NextResponse.json({ 
      error: "Failed to process prediction",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
