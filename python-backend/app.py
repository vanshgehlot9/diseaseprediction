from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from datetime import datetime
import os
from dotenv import load_dotenv
from ml_models import (
    DecisionTreePredictor,
    RandomForestPredictor,
    LogicalReasoningEngine,
    EnsemblePredictor
)
from gemini_integration import GeminiAI
from symptom_processor import SymptomProcessor
load_dotenv()
app = Flask(__name__)
CORS(app)
print("🔄 Loading ML models...")
decision_tree = DecisionTreePredictor()
random_forest = RandomForestPredictor()
logical_engine = LogicalReasoningEngine()
ensemble = EnsemblePredictor(decision_tree, random_forest, logical_engine)
gemini = GeminiAI(api_key=os.getenv('GEMINI_API_KEY'))
symptom_processor = SymptomProcessor()

print("✅ Models loaded successfully!")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'models_loaded': True,
        'gemini_configured': gemini.is_configured()
    })


@app.route('/api/symptoms', methods=['GET'])
def get_symptoms():
    """Get all available symptoms categorized"""
    try:
        symptoms = symptom_processor.get_all_symptoms()
        categorized = symptom_processor.categorize_symptoms(symptoms)
        
        return jsonify({
            'success': True,
            'categorized': categorized,
            'total': len(symptoms)
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/predict', methods=['POST'])
def predict_disease():
    """
    Main prediction endpoint using ensemble of:
    - Decision Tree Classifier
    - Random Forest Classifier
    - Logical Reasoning Engine
    - Gemini AI Enhancement
    """
    try:
        data = request.json
        symptoms = data.get('symptoms', [])
        patient_info = data.get('patientInfo', {})
        use_ai = data.get('useAI', True)
        
        # Validate input
        if not symptoms or len(symptoms) == 0:
            return jsonify({
                'success': False,
                'error': 'At least one symptom is required'
            }), 400
        
        print(f"📊 Processing prediction for symptoms: {symptoms}")
        
        # Step 1: Get predictions from Decision Tree
        dt_predictions = decision_tree.predict(symptoms, patient_info)
        print(f"🌲 Decision Tree predictions: {len(dt_predictions)}")
        
        # Step 2: Get predictions from Random Forest
        rf_predictions = random_forest.predict(symptoms, patient_info)
        print(f"🌳 Random Forest predictions: {len(rf_predictions)}")
        
        # Step 3: Apply Logical Reasoning
        logical_predictions = logical_engine.apply_rules(symptoms, patient_info)
        print(f"🧠 Logical reasoning predictions: {len(logical_predictions)}")
        
        # Step 4: Ensemble all predictions
        combined_predictions = ensemble.combine_predictions(
            dt_predictions,
            rf_predictions,
            logical_predictions,
            weights={'dt': 0.3, 'rf': 0.4, 'logical': 0.3}
        )
        print(f"🎯 Ensemble predictions: {len(combined_predictions)}")
        
        # Step 5: Enhance with Gemini AI if enabled
        if use_ai and gemini.is_configured():
            print("🤖 Enhancing with Gemini AI...")
            enhanced_predictions = gemini.enhance_predictions(
                combined_predictions,
                symptoms,
                patient_info
            )
        else:
            enhanced_predictions = combined_predictions
        
        # Step 6: Format response
        response_data = {
            'success': True,
            'predictions': enhanced_predictions[:10],  # Top 10
            'timestamp': datetime.now().isoformat(),
            'models_used': ['Decision Tree', 'Random Forest', 'Logical Reasoning'],
            'ai_enhanced': use_ai and gemini.is_configured()
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        import traceback
        traceback.print_exc()
        
        return jsonify({
            'success': False,
            'error': str(e),
            'details': 'Internal server error'
        }), 500


@app.route('/api/explain', methods=['POST'])
def explain_disease():
    """
    Get AI-powered explanation for a disease using Gemini
    """
    try:
        data = request.json
        disease = data.get('disease')
        symptoms = data.get('symptoms', [])
        
        if not disease:
            return jsonify({
                'success': False,
                'error': 'Disease name is required'
            }), 400
        
        # Get explanation from Gemini AI
        explanation = gemini.explain_disease(disease, symptoms)
        
        return jsonify({
            'success': True,
            'explanation': explanation
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/extract-symptoms', methods=['POST'])
def extract_symptoms():
    """
    Extract symptoms from natural language using Gemini AI
    """
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({
                'success': False,
                'error': 'Text is required'
            }), 400
        
        # Use Gemini to extract symptoms
        extracted = gemini.extract_symptoms_from_text(text)
        
        return jsonify({
            'success': True,
            'symptoms': extracted
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/check-interactions', methods=['POST'])
def check_interactions():
    """
    Check medication interactions using logical rules + Gemini AI
    """
    try:
        data = request.json
        medications = data.get('medications', [])
        
        if not medications:
            return jsonify({
                'success': False,
                'error': 'Medications list is required'
            }), 400
        
        # Check interactions using Gemini
        interactions = gemini.check_medication_interactions(medications)
        
        return jsonify({
            'success': True,
            'interactions': interactions
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/model-info', methods=['GET'])
def get_model_info():
    """
    Get information about loaded ML models
    """
    try:
        info = {
            'decision_tree': decision_tree.get_info(),
            'random_forest': random_forest.get_info(),
            'logical_engine': logical_engine.get_info(),
            'ensemble': ensemble.get_info(),
            'gemini_ai': {
                'configured': gemini.is_configured(),
                'model': 'gemini-1.5-flash'
            }
        }
        
        return jsonify({
            'success': True,
            'models': info
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    print("\n" + "="*60)
    print("🏥 Disease Prediction Backend Server")
    print("="*60)
    print("📊 ML Models: Decision Tree, Random Forest, Logical Reasoning")
    print("🤖 AI: Google Gemini")
    print(f"🌐 Running on: http://localhost:{port}")
    print("="*60 + "\n")
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=True
    )