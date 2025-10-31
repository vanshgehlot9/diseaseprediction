import { GoogleGenerativeAI } from '@google/generative-ai'
import { PredictionResult } from './csv-loader'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export interface GeminiPrediction {
  disease: string
  confidence: number
  severity: string
  description: string
  recommendations: string[]
  whenToSeeDoctorUrgent: boolean
}

export async function predictWithGemini(
  symptoms: string[],
  csvPredictions: PredictionResult[]
): Promise<GeminiPrediction[]> {
  try {
    console.log('🔧 Initializing Gemini AI model...')
    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro' })

    const symptomsList = symptoms.join(', ')
    const csvContext = csvPredictions.slice(0, 5).map(p => 
      `- ${p.disease} (${p.confidence}% match, ${p.severity} severity, category: ${p.category})`
    ).join('\n')

    console.log('📝 Generating AI prompt with', symptoms.length, 'symptoms')

    const prompt = `You are an experienced medical AI assistant analyzing patient symptoms. A person is experiencing the following symptoms:

**Reported Symptoms:** ${symptomsList}

**Initial Database Analysis:**
${csvContext}

**Your Task:**
Analyze these symptoms comprehensively and provide 3-5 most likely conditions with detailed insights.

**For each condition, provide:**

1. **Disease Name**: Specific and accurate
2. **Confidence Level (0-100)**: Based on symptom match and medical likelihood
3. **Severity**: mild, moderate, or severe
4. **Description**: Brief but specific explanation (2-3 sentences) about:
   - Why these symptoms suggest this condition
   - Key characteristics of this disease
   - What makes this a likely match

5. **Recommendations**: 3-5 specific, actionable recommendations such as:
   - Symptom monitoring guidance
   - Self-care measures specific to this condition
   - Lifestyle adjustments
   - When to escalate care
   - Prevention tips

6. **Urgent Care Flag**: true if immediate medical attention may be needed, false otherwise

**Important Guidelines:**
- Be specific and practical in recommendations
- Vary your advice based on the specific disease
- Consider symptom severity and combinations
- Be conservative with severe classifications
- Always emphasize the need for professional medical consultation
- Make each recommendation unique and helpful

**Response Format (JSON only, no markdown):**
[
  {
    "disease": "Specific Disease Name",
    "confidence": 85,
    "severity": "moderate",
    "description": "Detailed 2-3 sentence explanation connecting symptoms to disease and key characteristics",
    "recommendations": [
      "Specific recommendation 1 for this disease",
      "Specific recommendation 2 for this disease",
      "Specific recommendation 3 for this disease"
    ],
    "whenToSeeDoctorUrgent": false
  }
]

**CRITICAL:** 
- Return ONLY valid JSON array
- No markdown code blocks
- No additional text
- Make each disease's recommendations unique and specific to that condition
- Provide educational information, not medical diagnosis`

    console.log('🚀 Sending request to Gemini AI...')
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    console.log('✅ Gemini AI response received, length:', text.length)
    console.log('📄 Response preview:', text.substring(0, 200) + '...')

    // Try to extract JSON from the response
    let jsonText = text.trim()
    
    // Remove markdown code blocks if present
    jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '')
    
    // Find JSON array
    const jsonMatch = jsonText.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      try {
        const predictions = JSON.parse(jsonMatch[0])
        if (Array.isArray(predictions) && predictions.length > 0) {
          console.log('Successfully parsed Gemini predictions:', predictions.length)
          return predictions.slice(0, 5)
        }
      } catch (parseError) {
        console.error('Failed to parse Gemini JSON:', parseError)
      }
    }

    // Fallback: return enhanced CSV predictions
    console.warn('Using enhanced CSV predictions as fallback')
    return csvPredictions.slice(0, 5).map(p => ({
      disease: p.disease,
      confidence: p.confidence,
      severity: p.severity,
      description: `Based on your symptoms (${p.matchedSymptoms.join(', ')}), ${p.disease} is a potential match. This ${p.severity} severity condition falls under the ${p.category} category and requires appropriate attention.`,
      recommendations: generateSpecificRecommendations(p.disease, p.severity, p.category),
      whenToSeeDoctorUrgent: p.severity === 'severe',
    }))
  } catch (error) {
    console.error('Gemini API error:', error)
    
    // Fallback to enhanced CSV predictions
    return csvPredictions.slice(0, 5).map(p => ({
      disease: p.disease,
      confidence: p.confidence,
      severity: p.severity,
      description: `Based on your symptoms (${p.matchedSymptoms.join(', ')}), ${p.disease} is a potential match. This ${p.severity} severity condition falls under the ${p.category} category.`,
      recommendations: generateSpecificRecommendations(p.disease, p.severity, p.category),
      whenToSeeDoctorUrgent: p.severity === 'severe',
    }))
  }
}

// Generate specific recommendations based on disease characteristics
function generateSpecificRecommendations(disease: string, severity: string, category: string): string[] {
  const recommendations: string[] = []
  
  // Category-specific recommendations
  if (category.toLowerCase().includes('respiratory')) {
    recommendations.push('Monitor your breathing and note any changes in respiratory rate or difficulty')
    recommendations.push('Stay in well-ventilated areas and avoid smoke or strong odors')
    recommendations.push('Use a humidifier if air is dry, and practice deep breathing exercises')
  } else if (category.toLowerCase().includes('gastrointestinal')) {
    recommendations.push('Maintain hydration with clear fluids and electrolyte solutions')
    recommendations.push('Follow the BRAT diet (Bananas, Rice, Applesauce, Toast) if experiencing digestive issues')
    recommendations.push('Avoid spicy, fatty, or acidic foods until symptoms improve')
  } else if (category.toLowerCase().includes('neurological')) {
    recommendations.push('Keep a symptom diary noting triggers, duration, and intensity')
    recommendations.push('Ensure adequate rest in a quiet, dark environment')
    recommendations.push('Avoid screens and bright lights if experiencing sensitivity')
  } else if (category.toLowerCase().includes('cardiovascular')) {
    recommendations.push('Monitor your blood pressure and heart rate regularly')
    recommendations.push('Reduce sodium intake and maintain a heart-healthy diet')
    recommendations.push('Avoid strenuous activity until consulting with a healthcare provider')
  } else {
    recommendations.push('Keep a detailed log of your symptoms including onset, duration, and intensity')
    recommendations.push('Maintain adequate rest and avoid overexertion')
    recommendations.push('Stay well-hydrated and maintain balanced nutrition')
  }
  
  // Severity-specific recommendations
  if (severity === 'severe') {
    recommendations.push('Seek medical evaluation promptly - this condition may require professional treatment')
    recommendations.push('Do not delay care if symptoms worsen or new concerning symptoms appear')
  } else if (severity === 'moderate') {
    recommendations.push('Schedule an appointment with your healthcare provider within the next few days')
    recommendations.push('Watch for worsening symptoms and seek immediate care if condition deteriorates')
  } else {
    recommendations.push('Continue monitoring symptoms and consult a doctor if they persist beyond a week')
    recommendations.push('Practice good hygiene and self-care to support recovery')
  }
  
  // Always include this
  recommendations.push('Consult with a qualified healthcare professional for proper diagnosis and personalized treatment')
  
  return recommendations.slice(0, 5) // Return max 5 recommendations
}

export async function explainDiseaseWithGemini(
  disease: string,
  symptoms: string[]
): Promise<string> {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      console.warn('Gemini API key not configured, using fallback')
      throw new Error('API key not configured')
    }

    const model = genAI.getGenerativeModel({ model: 'models/gemini-pro' })

    const symptomsList = symptoms && symptoms.length > 0 ? symptoms.join(', ') : 'various symptoms'
    
    const prompt = `You are a compassionate medical information assistant. A person is experiencing ${symptomsList} and the preliminary analysis suggests ${disease}.

Please provide a comprehensive, easy-to-understand explanation covering:

1. **What is ${disease}?**
   - Clear definition in simple terms
   - Why this condition occurs

2. **Why these specific symptoms occur:**
   - Explain the connection between ${symptomsList} and ${disease}
   - How the condition affects the body

3. **What to expect:**
   - Typical progression of symptoms
   - How long symptoms usually last
   - Warning signs to watch for

4. **Self-care recommendations:**
   - Home remedies and comfort measures
   - Lifestyle adjustments
   - Things to avoid

5. **When to seek medical care:**
   - Signs that require immediate attention
   - When to schedule a doctor's visit
   - Emergency symptoms

6. **Prevention tips:**
   - How to prevent recurrence
   - General wellness advice

**Tone Guidelines:**
- Be warm, supportive, and reassuring (not alarming)
- Use simple language (avoid excessive medical jargon)
- Be specific and practical
- Focus on education and empowerment
- Length: 350-450 words

**CRITICAL DISCLAIMER:** 
End with: "⚠️ **Important:** This information is for educational purposes only and does not constitute medical advice, diagnosis, or treatment. Always consult with a qualified healthcare professional for personalized medical guidance."`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    if (!text || text.trim().length === 0) {
      throw new Error('Empty response from Gemini')
    }
    
    return text
  } catch (error) {
    console.error('Gemini explanation error:', error)
    return generateDynamicFallback(disease, symptoms)
  }
}

// Generate contextual fallback based on disease and symptoms
function generateDynamicFallback(disease: string, symptoms: string[]): string {
  const symptomsList = symptoms && symptoms.length > 0 ? symptoms.join(', ') : 'various symptoms'
  const symptomCount = symptoms.length
  
  return `# ${disease}

## Understanding Your Symptoms

You've reported experiencing ${symptomCount} symptom${symptomCount !== 1 ? 's' : ''}: **${symptomsList}**. Based on this pattern, ${disease} has been identified as a potential condition.

## What You Should Know

**About ${disease}:**
This condition is commonly associated with the symptoms you're experiencing. The presence of ${symptoms[0] || 'these symptoms'} is particularly characteristic of this condition.

**Your Specific Symptoms:**
${symptoms.slice(0, 3).map((s, i) => `${i + 1}. **${s}**: This symptom occurs when the body responds to the underlying condition.`).join('\n')}

## Recommended Actions

### Immediate Steps:
- **Monitor closely**: Keep track of any changes in your symptoms
- **Stay hydrated**: Drink plenty of water unless advised otherwise
- **Rest adequately**: Give your body time to recover
- **Record symptoms**: Note when they started, intensity, and any patterns

### Self-Care Measures:
- Maintain a comfortable environment
- Avoid known triggers or irritants
- Follow general wellness practices
- Don't self-medicate without professional guidance

## When to Seek Medical Attention

**Consult a healthcare provider if:**
- Symptoms persist for more than a few days
- Symptoms worsen despite self-care
- You develop new or concerning symptoms
- You have underlying health conditions
- You experience severe discomfort

**Seek immediate medical care if:**
- You have difficulty breathing
- You experience severe pain
- You have signs of severe dehydration
- Symptoms suddenly become much worse

## Next Steps

1. **Document everything**: Keep a symptom diary
2. **Schedule an appointment**: Consider seeing your healthcare provider for proper evaluation
3. **Don't wait if urgent**: If symptoms are severe, seek immediate care
4. **Get personalized advice**: A healthcare professional can provide diagnosis and treatment specific to your situation

---

⚠️ **Important Medical Disclaimer**

This information is for educational purposes only and should NOT replace professional medical advice, diagnosis, or treatment. This is an automated response based on symptom patterns and should not be considered a medical diagnosis.

**Every person is unique**, and only a qualified healthcare provider can:
- Perform proper physical examination
- Order appropriate diagnostic tests
- Provide accurate diagnosis
- Recommend suitable treatment
- Monitor your progress

**Always consult with a licensed healthcare professional** for medical concerns, especially if you're experiencing the symptoms described above.

---

*For accurate, personalized medical care, please schedule an appointment with your doctor or visit your local healthcare facility.*`
}
