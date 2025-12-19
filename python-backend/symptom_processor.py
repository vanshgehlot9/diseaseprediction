"""
Symptom Processing and Management
"""

import pandas as pd
import json


class SymptomProcessor:
    """Process and manage symptoms"""
    
    def __init__(self):
        self.symptoms = []
        self.categories = {}
        self._load_symptoms()
    
    def _load_symptoms(self):
        """Load symptoms from CSV"""
        try:
            df = pd.read_csv('../public/symptoms-list.csv')
            
            for _, row in df.iterrows():
                symptom = {
                    'id': row.get('id', row.get('symptom', '')),
                    'name': row.get('symptom', row.get('name', '')),
                    'category': row.get('category', 'General'),
                    'commonality': row.get('commonality', 50)
                }
                self.symptoms.append(symptom)
            
            print(f"✅ Loaded {len(self.symptoms)} symptoms")
            
        except Exception as e:
            print(f"⚠️ Symptom loading error: {e}")
            # Default symptoms
            self.symptoms = [
                {'id': '1', 'name': 'Headache', 'category': 'Neurological', 'commonality': 90},
                {'id': '2', 'name': 'Fever', 'category': 'General', 'commonality': 85},
                {'id': '3', 'name': 'Cough', 'category': 'Respiratory', 'commonality': 80},
                {'id': '4', 'name': 'Fatigue', 'category': 'General', 'commonality': 75},
            ]
    
    def get_all_symptoms(self):
        """Get all symptoms"""
        return self.symptoms
    
    def categorize_symptoms(self, symptoms=None):
        """Categorize symptoms by body system"""
        if symptoms is None:
            symptoms = self.symptoms
        
        categorized = {}
        
        for symptom in symptoms:
            category = symptom.get('category', 'General')
            
            if category not in categorized:
                categorized[category] = []
            
            categorized[category].append(symptom['name'])
        
        return categorized
    
    def search_symptoms(self, query):
        """Search symptoms by name"""
        query_lower = query.lower()
        
        results = [
            s for s in self.symptoms
            if query_lower in s['name'].lower()
        ]
        
        return results
    
    def get_symptom_by_id(self, symptom_id):
        """Get symptom by ID"""
        return next(
            (s for s in self.symptoms if s['id'] == symptom_id),
            None
        )
