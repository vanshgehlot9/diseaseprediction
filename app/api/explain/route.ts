import { type NextRequest, NextResponse } from "next/server"
import { explainDiseaseWithGemini } from "@/lib/gemini-ai"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { disease, symptoms } = body

    console.log('Explain API called with:', { disease, symptoms })

    if (!disease) {
      return NextResponse.json({ error: "Disease is required" }, { status: 400 })
    }

    let explanation: string
    let aiGenerated = false

    // Use Gemini AI for detailed explanation if available
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      try {
        console.log('Using Gemini AI for explanation...')
        explanation = await explainDiseaseWithGemini(disease, symptoms || [])
        aiGenerated = true
        console.log('Gemini AI explanation generated successfully')
      } catch (aiError) {
        console.warn("AI explanation failed, using fallback:", aiError)
        explanation = generateFallbackExplanation(disease, symptoms)
      }
    } else {
      console.log('Gemini API key not configured, using fallback')
      explanation = generateFallbackExplanation(disease, symptoms)
    }

    return NextResponse.json({
      success: true,
      explanation,
      aiGenerated,
    })
  } catch (error) {
    console.error("Explanation error:", error)
    return NextResponse.json({ 
      error: "Failed to generate explanation",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

function generateFallbackExplanation(disease: string, symptoms: string[]) {
  const symptomsList = symptoms && symptoms.length > 0 ? symptoms : ['various symptoms']
  const primarySymptom = symptomsList[0] || 'symptoms'
  const symptomCount = symptomsList.length
  
  // Different templates for variety
  const templates = [
    `# Understanding ${disease}

## Your Symptoms Analysis

You've reported ${symptomCount} symptom${symptomCount !== 1 ? 's' : ''}: **${symptomsList.join(', ')}**. These symptoms have led to the identification of ${disease} as a potential condition that warrants attention.

## What is ${disease}?

${disease} is a medical condition that commonly presents with symptoms like ${primarySymptom}. When the body experiences this condition, it often manifests through the symptoms you're currently experiencing.

## Why You're Experiencing These Symptoms

Each symptom serves as your body's way of signaling that something needs attention:
${symptomsList.slice(0, 4).map((s, i) => `- **${s}**: This symptom is commonly associated with ${disease} and indicates the body's response to the underlying condition`).join('\n')}

## What You Can Do Now

### Immediate Actions:
1. **Track Your Symptoms**: Document when they started, their intensity (1-10), and any patterns
2. **Stay Comfortable**: Rest in a comfortable environment and avoid activities that worsen symptoms
3. **Hydrate Well**: Drink plenty of fluids unless otherwise advised
4. **Monitor Changes**: Note any new symptoms or worsening of existing ones

### Self-Care Strategies:
- Maintain good hygiene practices
- Get adequate sleep and rest
- Eat nutritious, easy-to-digest foods
- Avoid known triggers or irritants
- Keep stress levels manageable

## When to Seek Medical Care

**Schedule a doctor's appointment if:**
- Symptoms persist for more than 3-5 days
- Symptoms interfere with daily activities
- You're unsure about the severity
- You have pre-existing health conditions
- You're taking other medications

**Seek immediate medical attention if:**
- Symptoms suddenly become severe
- You experience difficulty breathing
- You have chest pain or severe discomfort
- Symptoms include high fever (>103°F/39.4°C)
- You feel confused or disoriented

## Important Next Steps

This information provides general guidance, but **you need personalized medical care**. A healthcare professional can:
- Perform a thorough physical examination
- Order specific diagnostic tests if needed
- Provide an accurate diagnosis
- Prescribe appropriate treatment
- Monitor your progress and adjust care as needed

---

⚠️ **Critical Medical Disclaimer**

This information is educational only and does NOT constitute medical advice, diagnosis, or treatment. It is an automated response based on common symptom patterns.

**Always consult a qualified healthcare provider** for:
- Accurate diagnosis
- Personalized treatment plans
- Medication recommendations
- Ongoing medical management

**Your health is important** - don't hesitate to seek professional medical care.`,

    `# ${disease}: What You Need to Know

## Your Symptom Pattern

Based on your reported symptoms (${symptomsList.join(', ')}), the system has identified ${disease} as a condition that matches your symptom profile.

## About This Condition

${disease} is characterized by the types of symptoms you're experiencing. The presence of ${primarySymptom} along with your other symptoms creates a pattern often seen with this condition.

## Understanding Your Body's Signals

${symptomsList.length > 1 ? `Your ${symptomCount} symptoms are interconnected:` : 'Your symptom indicates:'}
${symptomsList.slice(0, 3).map((s, i) => `\n**${i + 1}. ${s}**\nThis occurs when the body responds to the underlying condition, serving as an alert signal.`).join('\n')}

## Practical Steps Forward

### Right Now:
✓ Create a symptom journal (time, intensity, triggers)
✓ Ensure you're getting enough rest
✓ Stay well-hydrated with water or clear fluids
✓ Avoid self-medication without professional guidance

### Over the Next Few Days:
✓ Monitor for any changes or new symptoms
✓ Maintain a healthy diet
✓ Practice stress-reduction techniques
✓ Prepare questions for your healthcare provider

### Long-term Considerations:
✓ Schedule a medical evaluation
✓ Discuss prevention strategies with your doctor
✓ Learn about risk factors and management
✓ Follow professional medical recommendations

## Medical Attention Guidelines

**Contact your doctor soon if:**
- Symptoms don't improve within a reasonable timeframe
- You're concerned about your condition
- Symptoms affect your quality of life
- You need clarification or reassurance

**Emergency care needed if:**
- Symptoms are severe or rapidly worsening
- You have warning signs (difficulty breathing, chest pain, etc.)
- You feel the situation is urgent
- Symptoms include severe pain or high fever

## Why Professional Care Matters

While this information is helpful for understanding, **only a licensed healthcare provider can**:
- Examine you properly
- Rule out other conditions
- Provide definitive diagnosis
- Prescribe appropriate medications
- Create a personalized treatment plan
- Ensure your safety and recovery

---

⚠️ **Medical Disclaimer**

This is educational information only - NOT medical advice or diagnosis. Every person's situation is unique and requires professional medical evaluation.

**Please consult with a qualified healthcare professional** for proper medical care tailored to your specific needs.`
  ]
  
  // Randomly select a template for variety (or use based on symptom count)
  const templateIndex = symptomCount % 2
  return templates[templateIndex]
}
