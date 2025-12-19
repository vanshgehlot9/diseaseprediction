"""
Google Gemini AI Integration
For: Disease explanations, symptom extraction, medical insights
"""

import google.generativeai as genai
import json
import re


class GeminiAI:
    """Gemini AI integration for medical predictions"""
    
    def __init__(self, api_key=None):
        self.api_key = api_key
        self.model = None
        
        if api_key:
            try:
                genai.configure(api_key=api_key)
                
                # List available models
                try:
                    available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
                    print(f"📋 Available Gemini models: {available_models[:5]}")
                except Exception as list_error:
                    print(f"⚠️ Could not list models: {list_error}")
                    available_models = []
                
                # Try different model names in order of preference
                model_names = [
                    'gemini-1.5-flash-latest',
                    'gemini-1.5-pro-latest', 
                    'gemini-1.5-flash',
                    'gemini-1.5-pro',
                    'gemini-pro',
                ]
                
                # If we got the list, use the first available one
                if available_models:
                    model_names = available_models + model_names
                
                for model_name in model_names:
                    try:
                        self.model = genai.GenerativeModel(model_name)
                        # Test the model with a simple generation
                        test_response = self.model.generate_content("Hello")
                        print(f"✅ Gemini AI configured successfully with model: {model_name}")
                        break
                    except Exception as model_error:
                        print(f"⚠️ Could not use model {model_name}: {str(model_error)[:100]}")
                        continue
                
                if not self.model:
                    print("❌ Could not initialize any Gemini model")
                    
            except Exception as e:
                print(f"⚠️ Gemini AI configuration error: {e}")
    
    def is_configured(self):
        """Check if Gemini is configured"""
        return self.model is not None
    
    def enhance_predictions(self, predictions, symptoms, patient_info):
        """Enhance predictions with AI insights"""
        if not self.is_configured():
            return predictions
        
        try:
            # Create prompt
            prompt = f"""
You are a medical AI assistant. Analyze these disease predictions and provide medical recommendations.

Patient Information:
- Age: {patient_info.get('age', 'Unknown')}
- Gender: {patient_info.get('gender', 'Unknown')}

Reported Symptoms:
{', '.join(symptoms)}

Top Predictions:
{', '.join([f"{p['name']} ({p['confidence']:.1f}%)" for p in predictions[:5]])}

For EACH of the top 3 predictions, provide:
1. 3-5 specific recommendations (lifestyle, when to see doctor, etc.)
2. Is this URGENT? (true/false)
3. Brief explanation why these symptoms match

Format response as JSON:
{{
  "predictions": [
    {{
      "name": "Disease Name",
      "recommendations": ["rec1", "rec2", "rec3"],
      "urgent": false,
      "explanation": "Brief explanation"
    }}
  ]
}}
"""
            
            # Generate response
            response = self.model.generate_content(prompt)
            
            # Parse JSON response
            json_match = re.search(r'\{[\s\S]*\}', response.text)
            if json_match:
                ai_data = json.loads(json_match.group())
                
                # Merge AI insights with predictions
                for pred in predictions[:10]:
                    ai_pred = next(
                        (p for p in ai_data.get('predictions', []) 
                         if p['name'].lower() == pred['name'].lower()),
                        None
                    )
                    
                    if ai_pred:
                        pred['recommendations'] = ai_pred.get('recommendations', [])
                        pred['whenToSeeDoctorUrgent'] = ai_pred.get('urgent', False)
                        pred['aiExplanation'] = ai_pred.get('explanation', '')
                        pred['aiEnhanced'] = True
            
            return predictions
            
        except Exception as e:
            print(f"⚠️ Gemini enhancement error: {e}")
            return predictions
    
    def explain_disease(self, disease_name, symptoms):
        """Get detailed explanation for a disease"""
        if not self.is_configured():
            return "AI explanation not available. Please configure Gemini API key."
        
        try:
            prompt = f"""
Explain {disease_name} in patient-friendly language.

Patient's symptoms: {', '.join(symptoms)}

Provide:
1. **What is {disease_name}?** (2-3 sentences)
2. **Why do these symptoms match?** (explain the connection)
3. **Common causes** (list 3-4)
4. **Treatment options** (general recommendations)
5. **Prevention tips** (3-4 tips)
6. **When to see a doctor urgently**

Use simple, clear language. Avoid medical jargon.
Format with markdown headers and bullet points.
"""
            
            response = self.model.generate_content(prompt)
            return response.text
            
        except Exception as e:
            print(f"⚠️ Gemini explanation error: {e}")
            return f"Error generating explanation: {str(e)}"
    
    def extract_symptoms_from_text(self, text):
        """Extract symptoms from natural language description"""
        if not self.is_configured():
            return []
        
        try:
            prompt = f"""
Extract medical symptoms from this patient description:
"{text}"

Return ONLY a JSON array of symptoms with this format:
[
  {{
    "name": "symptom name",
    "severity": "mild|moderate|severe",
    "duration": "duration if mentioned, else 'unknown'"
  }}
]

Common symptoms to look for: headache, fever, cough, fatigue, nausea, pain, dizziness, etc.
Return ONLY the JSON array, no other text.
"""
            
            response = self.model.generate_content(prompt)
            
            # Extract JSON from response
            json_match = re.search(r'\[[\s\S]*\]', response.text)
            if json_match:
                symptoms = json.loads(json_match.group())
                return symptoms
            
            return []
            
        except Exception as e:
            print(f"⚠️ Symptom extraction error: {e}")
            return []
    
    def check_medication_interactions(self, medications):
        """Check for medication interactions"""
        if not self.is_configured():
            return {
                'hasInteractions': False,
                'message': 'AI not configured'
            }
        
        try:
            prompt = f"""
Check for potential interactions between these medications:
{', '.join(medications)}

Provide:
1. Are there any known interactions? (yes/no)
2. Severity of interactions (none/mild/moderate/severe)
3. List specific interactions
4. Recommendations

Format as JSON:
{{
  "hasInteractions": true/false,
  "severity": "none|mild|moderate|severe",
  "interactions": [
    {{
      "drugs": ["Drug A", "Drug B"],
      "effect": "description",
      "severity": "mild|moderate|severe"
    }}
  ],
  "recommendations": ["rec1", "rec2"]
}}
"""
            
            response = self.model.generate_content(prompt)
            
            # Parse JSON
            json_match = re.search(r'\{[\s\S]*\}', response.text)
            if json_match:
                return json.loads(json_match.group())
            
            return {'hasInteractions': False}
            
        except Exception as e:
            print(f"⚠️ Interaction check error: {e}")
            return {'hasInteractions': False, 'error': str(e)}
    
    def refine_confidence(self, disease, symptoms, patient_info, base_confidence):
        """Use AI to refine confidence score based on patient context"""
        if not self.is_configured():
            return base_confidence
        
        try:
            prompt = f"""
Medical AI: Refine the confidence score for this diagnosis.

Disease: {disease}
Base Confidence: {base_confidence}%
Patient: {patient_info.get('age', 'unknown')} years, {patient_info.get('gender', 'unknown')}
Symptoms: {', '.join(symptoms)}

Consider:
- Age-related risk factors
- Gender-specific conditions
- Symptom severity and combination
- Common vs rare presentation

Return ONLY a number between 0-100 representing refined confidence.
"""
            
            response = self.model.generate_content(prompt)
            
            # Extract number
            number = re.search(r'\d+', response.text)
            if number:
                refined = int(number.group())
                return max(0, min(100, refined))  # Clamp 0-100
            
            return base_confidence
            
        except Exception as e:
            print(f"⚠️ Confidence refinement error: {e}")
            return base_confidence
