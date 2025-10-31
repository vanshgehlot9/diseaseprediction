import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(request: NextRequest) {
  try {
    const { medications, conditions } = await request.json()

    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return NextResponse.json(
        { error: 'Invalid medications list' },
        { status: 400 }
      )
    }

    if (!conditions || !Array.isArray(conditions) || conditions.length === 0) {
      return NextResponse.json(
        { error: 'Invalid conditions list' },
        { status: 400 }
      )
    }

    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro' })

    const prompt = `You are a medical AI assistant analyzing potential drug-disease interactions.

**Patient's Current Medications:**
${medications.map((med, idx) => `${idx + 1}. ${med}`).join('\n')}

**Predicted Medical Conditions:**
${conditions.map((cond, idx) => `${idx + 1}. ${cond}`).join('\n')}

**Your Task:**
Analyze potential interactions between these medications and the predicted conditions. Consider:
1. Drug-disease interactions (medications that could worsen the conditions)
2. Contraindications
3. Precautions needed
4. Alternative recommendations if applicable

**Response Format (JSON only, no markdown):**
{
  "hasInteractions": true/false,
  "interactions": [
    {
      "medication": "medication name",
      "condition": "condition name",
      "severity": "high|moderate|low",
      "description": "explanation of the interaction",
      "recommendation": "what the patient should do"
    }
  ],
  "generalAdvice": "overall recommendations for the patient"
}

**Severity Guidelines:**
- high: Contraindicated or could significantly worsen condition
- moderate: May cause complications, close monitoring needed
- low: Minor interaction, awareness recommended

**Important:**
- Be conservative and prioritize patient safety
- If no significant interactions, set hasInteractions to false with empty array
- Always recommend consulting healthcare provider
- Return ONLY valid JSON, no markdown code blocks`

    const result = await model.generateContent(prompt)
    const response = await result.response
    let textResponse = response.text().trim()

    // Clean up response
    textResponse = textResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

    const parsed = JSON.parse(textResponse)

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Error checking interactions:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check interactions',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
