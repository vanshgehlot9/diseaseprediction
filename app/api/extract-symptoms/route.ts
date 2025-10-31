import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getAllSymptoms } from '@/lib/prediction-engine'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Invalid input text' },
        { status: 400 }
      )
    }

    // Get all available symptoms
    const availableSymptoms = getAllSymptoms()
    const symptomsList = availableSymptoms.map(s => s.name).join(', ')

    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro' })

    const prompt = `You are a medical symptom extraction AI. Extract symptoms from the patient's description and match them to our symptom database.

**Patient's Description:**
${text}

**Available Symptoms in our database:**
${symptomsList}

**Your Task:**
1. Identify all symptoms mentioned or implied in the patient's description
2. Match them to symptoms from our database
3. Estimate the severity based on the patient's description (mild, moderate, severe)
4. Estimate the duration from the patient's description

**Response Format (JSON only, no markdown):**
{
  "symptoms": [
    {
      "name": "exact symptom name from database",
      "severity": "mild|moderate|severe",
      "duration": "less than 24 hours|1-3 days|3-7 days|1-2 weeks|2-4 weeks|more than a month"
    }
  ]
}

**Rules:**
- Only include symptoms that exist in our database
- Be conservative with severity estimates
- If duration is not mentioned, use a reasonable default
- Return empty array if no symptoms can be matched
- Return ONLY valid JSON, no markdown code blocks`

    const result = await model.generateContent(prompt)
    const response = await result.response
    let textResponse = response.text().trim()

    // Clean up response
    textResponse = textResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

    const parsed = JSON.parse(textResponse)

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Error extracting symptoms:', error)
    return NextResponse.json(
      { error: 'Failed to extract symptoms', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
