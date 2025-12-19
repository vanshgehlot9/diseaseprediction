"""
Test the Python backend ML models
"""

import sys
sys.path.append('..')

from ml_models import DecisionTreePredictor, RandomForestPredictor, LogicalReasoningEngine, EnsemblePredictor
from gemini_integration import GeminiAI
import os

print("="*60)
print("🧪 Testing ML Models")
print("="*60)
print()

# Test symptoms
test_symptoms = ['Headache', 'Fever', 'Cough', 'Fatigue']
patient_info = {'age': 35, 'gender': 'male'}

print(f"Test Symptoms: {test_symptoms}")
print(f"Patient Info: {patient_info}")
print()

# Test Decision Tree
print("1️⃣  Testing Decision Tree...")
dt = DecisionTreePredictor()
dt_predictions = dt.predict(test_symptoms, patient_info)
print(f"   ✅ Got {len(dt_predictions)} predictions")
if dt_predictions:
    print(f"   Top: {dt_predictions[0]['name']} ({dt_predictions[0]['confidence']:.1f}%)")
print()

# Test Random Forest
print("2️⃣  Testing Random Forest...")
rf = RandomForestPredictor()
rf_predictions = rf.predict(test_symptoms, patient_info)
print(f"   ✅ Got {len(rf_predictions)} predictions")
if rf_predictions:
    print(f"   Top: {rf_predictions[0]['name']} ({rf_predictions[0]['confidence']:.1f}%)")
print()

# Test Logical Reasoning
print("3️⃣  Testing Logical Reasoning...")
lr = LogicalReasoningEngine()
lr_predictions = lr.apply_rules(test_symptoms, patient_info)
print(f"   ✅ Got {len(lr_predictions)} predictions")
if lr_predictions:
    print(f"   Top: {lr_predictions[0]['name']} ({lr_predictions[0]['confidence']:.1f}%)")
    if 'rule_applied' in lr_predictions[0]:
        print(f"   Rule: {lr_predictions[0]['rule_applied']}")
print()

# Test Ensemble
print("4️⃣  Testing Ensemble...")
ensemble = EnsemblePredictor(dt, rf, lr)
ensemble_predictions = ensemble.combine_predictions(dt_predictions, rf_predictions, lr_predictions)
print(f"   ✅ Got {len(ensemble_predictions)} predictions")
if ensemble_predictions:
    print(f"   Top: {ensemble_predictions[0]['name']} ({ensemble_predictions[0]['confidence']:.1f}%)")
    print(f"   Models: {', '.join(ensemble_predictions[0].get('models', []))}")
print()

# Test Gemini (if configured)
print("5️⃣  Testing Gemini AI...")
api_key = os.getenv('GEMINI_API_KEY')
if api_key:
    gemini = GeminiAI(api_key=api_key)
    if gemini.is_configured():
        print("   ✅ Gemini configured")
        # Test symptom extraction
        test_text = "I have a terrible headache and I've been coughing a lot"
        extracted = gemini.extract_symptoms_from_text(test_text)
        print(f"   Extracted {len(extracted)} symptoms from text")
        for s in extracted:
            print(f"      - {s['name']} ({s['severity']})")
    else:
        print("   ⚠️  Gemini not configured")
else:
    print("   ⚠️  GEMINI_API_KEY not set in .env")
print()

print("="*60)
print("✅ Testing Complete!")
print("="*60)
