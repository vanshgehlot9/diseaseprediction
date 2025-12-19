"""
Machine Learning Models for Disease Prediction
- Decision Tree Classifier
- Random Forest Classifier
- Logical Reasoning Engine
- Ensemble Predictor
"""

import pandas as pd
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import pickle
import os
import json


class DecisionTreePredictor:
    """Decision Tree based disease predictor"""
    
    def __init__(self):
        self.model = None
        self.symptom_encoder = LabelEncoder()
        self.disease_encoder = LabelEncoder()
        self.symptom_list = []
        self.disease_data = {}
        self._load_data()
        self._train_model()
    
    def _load_data(self):
        """Load symptom-disease dataset"""
        try:
            # Load disease mappings
            with open('../public/symptom-disease.json', 'r') as f:
                data = json.load(f)
                self.disease_data = data.get('diseases', [])
            
            # Load symptoms from CSV
            df = pd.read_csv('../public/symptoms-list.csv')
            self.symptom_list = df['symptom'].tolist() if 'symptom' in df.columns else []
            
            print(f"✅ Loaded {len(self.disease_data)} diseases")
            print(f"✅ Loaded {len(self.symptom_list)} symptoms")
            
        except Exception as e:
            print(f"⚠️ Warning loading data: {e}")
            # Use default data
            self.disease_data = []
            self.symptom_list = []
    
    def _train_model(self):
        """Train decision tree model"""
        if not self.disease_data:
            print("⚠️ No training data available")
            return
        
        # Prepare training data
        X_train = []
        y_train = []
        
        for disease in self.disease_data:
            disease_symptoms = disease.get('symptoms', [])
            disease_name = disease.get('name', '')
            
            # Create feature vector (binary: symptom present or not)
            feature_vector = [1 if s in disease_symptoms else 0 for s in self.symptom_list]
            
            X_train.append(feature_vector)
            y_train.append(disease_name)
        
        # Train Decision Tree
        self.model = DecisionTreeClassifier(
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42
        )
        
        if len(X_train) > 0:
            self.model.fit(X_train, y_train)
            print(f"✅ Decision Tree trained on {len(X_train)} samples")
    
    def predict(self, symptoms, patient_info=None):
        """Predict diseases based on symptoms"""
        predictions = []
        
        # Method 1: Pattern matching (rule-based)
        for disease in self.disease_data:
            disease_symptoms = [s.lower() for s in disease.get('symptoms', [])]
            user_symptoms = [s.lower() for s in symptoms]
            
            # Count matches
            matched = [s for s in user_symptoms if s in disease_symptoms]
            
            if len(matched) > 0:
                confidence = (len(matched) / len(disease_symptoms)) * 100
                
                # Age/gender adjustments
                if patient_info:
                    confidence = self._adjust_for_demographics(
                        confidence, 
                        disease, 
                        patient_info
                    )
                
                severity = self._calculate_severity(disease, matched)
                
                predictions.append({
                    'id': disease.get('id', ''),
                    'name': disease.get('name', ''),
                    'confidence': round(confidence, 2),
                    'severity': severity,
                    'description': disease.get('description', ''),
                    'matchedSymptoms': matched,
                    'category': disease.get('category', 'General'),
                    'model': 'Decision Tree'
                })
        
        # Method 2: ML model prediction (if trained)
        if self.model and len(self.symptom_list) > 0:
            try:
                # Create feature vector
                feature_vector = [1 if s.lower() in [sy.lower() for sy in symptoms] else 0
                                 for s in self.symptom_list]
                
                # Get prediction probabilities
                if hasattr(self.model, 'predict_proba'):
                    proba = self.model.predict_proba([feature_vector])[0]
                    classes = self.model.classes_
                    
                    # Add ML predictions
                    for disease_name, prob in zip(classes, proba):
                        if prob > 0.1:  # 10% threshold
                            # Check if already in predictions
                            existing = next((p for p in predictions 
                                           if p['name'].lower() == disease_name.lower()), None)
                            
                            if existing:
                                # Boost confidence
                                existing['confidence'] = min(100, existing['confidence'] * 1.2)
                            else:
                                # Add new prediction
                                disease_info = next((d for d in self.disease_data 
                                                   if d['name'].lower() == disease_name.lower()), None)
                                
                                if disease_info:
                                    predictions.append({
                                        'id': disease_info.get('id', ''),
                                        'name': disease_name,
                                        'confidence': round(prob * 100, 2),
                                        'severity': 'moderate',
                                        'description': disease_info.get('description', ''),
                                        'matchedSymptoms': symptoms,
                                        'category': disease_info.get('category', 'General'),
                                        'model': 'Decision Tree ML'
                                    })
            except Exception as e:
                print(f"⚠️ ML prediction error: {e}")
        
        # Sort by confidence
        predictions.sort(key=lambda x: x['confidence'], reverse=True)
        
        return predictions[:10]  # Top 10
    
    def _adjust_for_demographics(self, confidence, disease, patient_info):
        """Adjust confidence based on age and gender"""
        age = patient_info.get('age', 30)
        gender = patient_info.get('gender', 'unknown')
        
        # Age-based adjustments
        if 'elderly' in disease.get('risk_factors', []) and age > 60:
            confidence *= 1.2
        elif 'children' in disease.get('risk_factors', []) and age < 18:
            confidence *= 1.2
        
        # Gender-based adjustments (example)
        if gender == 'female' and 'pregnancy' in disease.get('symptoms', []):
            confidence *= 1.1
        
        return min(100, confidence)  # Cap at 100%
    
    def _calculate_severity(self, disease, matched_symptoms):
        """Calculate severity based on symptoms and disease info"""
        urgent_keywords = ['chest pain', 'difficulty breathing', 'severe bleeding', 
                          'unconscious', 'stroke', 'heart attack']
        
        # Check for urgent symptoms
        for symptom in matched_symptoms:
            if any(keyword in symptom.lower() for keyword in urgent_keywords):
                return 'severe'
        
        # Check disease severity
        if disease.get('severity') == 'critical' or disease.get('isCritical'):
            return 'severe'
        elif disease.get('severity') in ['moderate', 'high']:
            return 'moderate'
        
        return 'mild'
    
    def get_info(self):
        """Get model information"""
        return {
            'type': 'Decision Tree Classifier',
            'trained': self.model is not None,
            'diseases_count': len(self.disease_data),
            'symptoms_count': len(self.symptom_list),
            'max_depth': 10
        }


class RandomForestPredictor:
    """Random Forest based disease predictor"""
    
    def __init__(self):
        self.model = None
        self.symptom_list = []
        self.disease_data = {}
        self._load_data()
        self._train_model()
    
    def _load_data(self):
        """Load dataset"""
        try:
            with open('../public/symptom-disease.json', 'r') as f:
                data = json.load(f)
                self.disease_data = data.get('diseases', [])
            
            df = pd.read_csv('../public/symptoms-list.csv')
            self.symptom_list = df['symptom'].tolist() if 'symptom' in df.columns else []
            
        except Exception as e:
            print(f"⚠️ Random Forest data loading error: {e}")
            self.disease_data = []
            self.symptom_list = []
    
    def _train_model(self):
        """Train Random Forest model"""
        if not self.disease_data:
            return
        
        X_train = []
        y_train = []
        
        for disease in self.disease_data:
            disease_symptoms = disease.get('symptoms', [])
            disease_name = disease.get('name', '')
            
            feature_vector = [1 if s in disease_symptoms else 0 for s in self.symptom_list]
            
            X_train.append(feature_vector)
            y_train.append(disease_name)
        
        if len(X_train) > 0:
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=15,
                min_samples_split=5,
                random_state=42
            )
            self.model.fit(X_train, y_train)
            print(f"✅ Random Forest trained with {self.model.n_estimators} trees")
    
    def predict(self, symptoms, patient_info=None):
        """Predict using Random Forest"""
        predictions = []
        
        if not self.model or len(self.symptom_list) == 0:
            return predictions
        
        try:
            # Create feature vector
            feature_vector = [1 if s.lower() in [sy.lower() for sy in symptoms] else 0
                             for s in self.symptom_list]
            
            # Get predictions
            proba = self.model.predict_proba([feature_vector])[0]
            classes = self.model.classes_
            
            for disease_name, prob in zip(classes, proba):
                if prob > 0.05:  # 5% threshold
                    disease_info = next((d for d in self.disease_data 
                                       if d['name'].lower() == disease_name.lower()), None)
                    
                    if disease_info:
                        predictions.append({
                            'id': disease_info.get('id', ''),
                            'name': disease_name,
                            'confidence': round(prob * 100, 2),
                            'severity': disease_info.get('severity', 'moderate'),
                            'description': disease_info.get('description', ''),
                            'matchedSymptoms': symptoms,
                            'category': disease_info.get('category', 'General'),
                            'model': 'Random Forest'
                        })
            
            predictions.sort(key=lambda x: x['confidence'], reverse=True)
            
        except Exception as e:
            print(f"⚠️ Random Forest prediction error: {e}")
        
        return predictions[:10]
    
    def get_info(self):
        """Get model information"""
        return {
            'type': 'Random Forest Classifier',
            'trained': self.model is not None,
            'n_estimators': 100,
            'max_depth': 15
        }


class LogicalReasoningEngine:
    """Rule-based logical reasoning for disease prediction"""
    
    def __init__(self):
        self.rules = self._load_rules()
        self.disease_data = self._load_disease_data()
    
    def _load_disease_data(self):
        """Load disease data"""
        try:
            with open('../public/symptom-disease.json', 'r') as f:
                data = json.load(f)
                return data.get('diseases', [])
        except:
            return []
    
    def _load_rules(self):
        """Define logical rules for disease prediction"""
        return [
            # Rule 1: Respiratory conditions
            {
                'name': 'Respiratory Rule',
                'conditions': lambda s: any(x in s for x in ['cough', 'fever', 'fatigue']),
                'diseases': ['COVID-19', 'Flu', 'Common Cold', 'Bronchitis'],
                'confidence_boost': 1.3
            },
            # Rule 2: Cardiovascular
            {
                'name': 'Cardiovascular Rule',
                'conditions': lambda s: any(x in s for x in ['chest pain', 'shortness of breath']),
                'diseases': ['Heart Attack', 'Angina', 'Coronary Artery Disease'],
                'confidence_boost': 1.5,
                'severity': 'severe'
            },
            # Rule 3: Gastrointestinal
            {
                'name': 'Gastrointestinal Rule',
                'conditions': lambda s: any(x in s for x in ['nausea', 'vomiting', 'diarrhea']),
                'diseases': ['Food Poisoning', 'Gastroenteritis', 'IBS'],
                'confidence_boost': 1.2
            },
            # Rule 4: Neurological
            {
                'name': 'Neurological Rule',
                'conditions': lambda s: any(x in s for x in ['headache', 'dizziness', 'confusion']),
                'diseases': ['Migraine', 'Concussion', 'Stroke'],
                'confidence_boost': 1.25
            },
            # Rule 5: Urgent conditions
            {
                'name': 'Emergency Rule',
                'conditions': lambda s: any(x in s for x in ['severe bleeding', 'unconscious', 'chest pain']),
                'diseases': ['Medical Emergency'],
                'confidence_boost': 2.0,
                'severity': 'severe',
                'urgent': True
            }
        ]
    
    def apply_rules(self, symptoms, patient_info=None):
        """Apply logical rules to symptoms"""
        predictions = []
        symptoms_lower = [s.lower() for s in symptoms]
        
        # Apply each rule
        for rule in self.rules:
            if rule['conditions'](symptoms_lower):
                for disease_name in rule['diseases']:
                    # Find disease in database
                    disease_info = next((d for d in self.disease_data 
                                       if d['name'].lower() == disease_name.lower()), None)
                    
                    if disease_info:
                        # Calculate base confidence
                        disease_symptoms = [s.lower() for s in disease_info.get('symptoms', [])]
                        matched = [s for s in symptoms_lower if s in disease_symptoms]
                        
                        base_confidence = (len(matched) / len(disease_symptoms) * 100) if disease_symptoms else 50
                        
                        # Apply rule boost
                        confidence = min(100, base_confidence * rule.get('confidence_boost', 1.0))
                        
                        predictions.append({
                            'id': disease_info.get('id', ''),
                            'name': disease_name,
                            'confidence': round(confidence, 2),
                            'severity': rule.get('severity', disease_info.get('severity', 'moderate')),
                            'description': disease_info.get('description', ''),
                            'matchedSymptoms': matched,
                            'category': disease_info.get('category', 'General'),
                            'model': 'Logical Reasoning',
                            'rule_applied': rule['name'],
                            'urgent': rule.get('urgent', False)
                        })
        
        # Remove duplicates (keep highest confidence)
        unique_predictions = {}
        for pred in predictions:
            name = pred['name']
            if name not in unique_predictions or pred['confidence'] > unique_predictions[name]['confidence']:
                unique_predictions[name] = pred
        
        result = list(unique_predictions.values())
        result.sort(key=lambda x: x['confidence'], reverse=True)
        
        return result
    
    def get_info(self):
        """Get engine information"""
        return {
            'type': 'Logical Reasoning Engine',
            'rules_count': len(self.rules),
            'rule_types': [r['name'] for r in self.rules]
        }


class EnsemblePredictor:
    """Ensemble predictor combining all models"""
    
    def __init__(self, decision_tree, random_forest, logical_engine):
        self.decision_tree = decision_tree
        self.random_forest = random_forest
        self.logical_engine = logical_engine
    
    def combine_predictions(self, dt_preds, rf_preds, logical_preds, weights=None):
        """Combine predictions from multiple models"""
        if weights is None:
            weights = {'dt': 0.3, 'rf': 0.4, 'logical': 0.3}
        
        # Collect all unique diseases
        all_predictions = {}
        
        # Add Decision Tree predictions
        for pred in dt_preds:
            name = pred['name']
            all_predictions[name] = {
                **pred,
                'dt_confidence': pred['confidence'],
                'models': ['Decision Tree']
            }
        
        # Add Random Forest predictions
        for pred in rf_preds:
            name = pred['name']
            if name in all_predictions:
                all_predictions[name]['rf_confidence'] = pred['confidence']
                all_predictions[name]['models'].append('Random Forest')
            else:
                all_predictions[name] = {
                    **pred,
                    'rf_confidence': pred['confidence'],
                    'models': ['Random Forest']
                }
        
        # Add Logical predictions
        for pred in logical_preds:
            name = pred['name']
            if name in all_predictions:
                all_predictions[name]['logical_confidence'] = pred['confidence']
                all_predictions[name]['models'].append('Logical Reasoning')
                if pred.get('urgent'):
                    all_predictions[name]['urgent'] = True
            else:
                all_predictions[name] = {
                    **pred,
                    'logical_confidence': pred['confidence'],
                    'models': ['Logical Reasoning']
                }
        
        # Calculate weighted ensemble confidence
        for name, pred in all_predictions.items():
            dt_conf = pred.get('dt_confidence', 0)
            rf_conf = pred.get('rf_confidence', 0)
            logical_conf = pred.get('logical_confidence', 0)
            
            # Weighted average
            ensemble_confidence = (
                dt_conf * weights['dt'] +
                rf_conf * weights['rf'] +
                logical_conf * weights['logical']
            )
            
            # If only some models predicted, adjust weights
            model_count = len(pred['models'])
            if model_count < 3:
                ensemble_confidence = ensemble_confidence * (model_count / 3) * 1.5
            
            pred['confidence'] = round(min(100, ensemble_confidence), 2)
            pred['ensemble'] = True
        
        # Convert to list and sort
        result = list(all_predictions.values())
        result.sort(key=lambda x: x['confidence'], reverse=True)
        
        return result
    
    def get_info(self):
        """Get ensemble information"""
        return {
            'type': 'Ensemble Predictor',
            'models': ['Decision Tree', 'Random Forest', 'Logical Reasoning'],
            'weighting': 'Weighted average with model agreement boost'
        }
