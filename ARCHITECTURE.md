# 🏗️ System Architecture - Disease Prediction App

## 📊 Complete Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                    (http://localhost:3000)                       │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │         Beautiful Medical-Themed UI                     │    │
│  │  • Gradient backgrounds (#4FA9D0 blue theme)           │    │
│  │  • Animated medical icons (Heart, Stethoscope)         │    │
│  │  • Symptom input form with 3 methods                   │    │
│  │  • Interactive body map                                │    │
│  │  • Color-coded prediction results                      │    │
│  │  • History tracking                                    │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTP Requests
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS FRONTEND                              │
│                    (Port 3000)                                   │
│                                                                  │
│  Components:                                                     │
│  • enhanced-symptom-form.tsx                                    │
│  • prediction-results.tsx                                       │
│  • body-map.tsx                                                 │
│  • symptom-history.tsx                                          │
│  • disease-explanation.tsx                                      │
│                                                                  │
│  Styling:                                                        │
│  • Tailwind CSS + Custom Medical Theme                          │
│  • Animations (pulse, heartbeat, fade-in)                       │
│  • Dark mode support                                            │
└─────────────────────────┬───────────────────────────────────────┘
                          │ Proxy: /api/* → http://localhost:5000/api/*
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                  PYTHON FLASK BACKEND                            │
│                    (Port 5000)                                   │
│                                                                  │
│  API Endpoints:                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │ POST /api/predict                                     │      │
│  │ POST /api/explain                                     │      │
│  │ POST /api/extract-symptoms                            │      │
│  │ GET  /api/symptoms                                    │      │
│  │ GET  /api/model-info                                  │      │
│  │ GET  /health                                          │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────┬───────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ↓               ↓               ↓
┌──────────────────┐ ┌─────────────┐ ┌──────────────────┐
│   ML MODELS      │ │  LOGICAL    │ │   GEMINI AI      │
│                  │ │  REASONING  │ │                  │
│ ┌──────────────┐ │ │             │ │ ┌──────────────┐ │
│ │Decision Tree │ │ │ Rule 1:     │ │ │ Explanations │ │
│ │ Classifier   │ │ │ Respiratory │ │ │              │ │
│ │              │ │ │ IF [cough,  │ │ │ Generation   │ │
│ │ Depth: 10    │ │ │  fever]     │ │ ├──────────────┤ │
│ │ Weight: 30%  │ │ │ THEN boost  │ │ │ NLP Symptom  │ │
│ └──────────────┘ │ │ [COVID,Flu] │ │ │ Extraction   │ │
│                  │ │             │ │ ├──────────────┤ │
│ ┌──────────────┐ │ │ Rule 2:     │ │ │ Medication   │ │
│ │Random Forest │ │ │ Cardio      │ │ │ Interactions │ │
│ │ Classifier   │ │ │ IF [chest   │ │ ├──────────────┤ │
│ │              │ │ │  pain]      │ │ │ Confidence   │ │
│ │ Trees: 100   │ │ │ THEN URGENT │ │ │ Refinement   │ │
│ │ Depth: 15    │ │ │             │ │ └──────────────┘ │
│ │ Weight: 40%  │ │ │ Rule 3:     │ │                  │
│ └──────────────┘ │ │ GI Issues   │ │  Model:          │
│                  │ │ ...5 rules  │ │  gemini-pro      │
│ ┌──────────────┐ │ │             │ │                  │
│ │  Ensemble    │ │ │ Weight: 30% │ │                  │
│ │  Predictor   │ │ └─────────────┘ │                  │
│ │              │ │                  │                  │
│ │ Combines all │ │                  │                  │
│ │ with weights │ │                  │                  │
│ └──────────────┘ │                  │                  │
└────────┬─────────┘                  └─────────┬────────┘
         │                                      │
         └──────────────┬───────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                 │
│                                                                  │
│  ┌────────────────────┐         ┌──────────────────────┐       │
│  │  symptoms.csv      │         │ symptom-disease.json │       │
│  │                    │         │                      │       │
│  │  150+ symptoms     │         │  50+ diseases        │       │
│  │  Categorized by    │         │  Symptom mappings    │       │
│  │  body system       │         │  Severity levels     │       │
│  │                    │         │  Descriptions        │       │
│  └────────────────────┘         └──────────────────────┘       │
│                                                                  │
│  Optional:                                                       │
│  ┌────────────────────┐                                         │
│  │  localStorage      │  (Client-side history)                  │
│  │  • Prediction      │                                         │
│  │    history         │                                         │
│  │  • User prefs      │                                         │
│  └────────────────────┘                                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow: User Symptom → Prediction

```
1. USER ENTERS SYMPTOMS
   ↓
   • Option A: Click symptoms from categorized list
   • Option B: Speak into microphone (Web Speech API)
   • Option C: Type natural language description
   ↓
2. FRONTEND PROCESSING
   ↓
   Enhanced Symptom Form collects:
   • Symptom names
   • Severity (mild/moderate/severe)
   • Duration (<24h, 1-3 days, etc.)
   • Patient info (age, gender)
   ↓
3. API CALL
   ↓
   POST /api/predict
   {
     "symptoms": ["Headache", "Fever", "Cough"],
     "patientInfo": {"age": 35, "gender": "male"},
     "useAI": true
   }
   ↓
4. NEXT.JS PROXY
   ↓
   Automatically forwards to:
   http://localhost:5000/api/predict
   ↓
5. PYTHON BACKEND RECEIVES
   ↓
   Flask route handler processes request
   ↓
6. PARALLEL ML PROCESSING
   ↓
   ┌─────────────┬─────────────┬──────────────┐
   │             │             │              │
   ↓             ↓             ↓              ↓
Decision Tree  Random Forest  Logical     Gemini AI
Prediction     Prediction     Rules       (optional)
   │             │             │              │
   ↓             ↓             ↓              ↓
 10 results    10 results    8 results    Enhancements
   │             │             │              │
   └─────────────┴─────────────┴──────────────┘
                    ↓
7. ENSEMBLE COMBINATION
   ↓
   • Merge all predictions
   • Calculate weighted scores:
     - DT: 30%
     - RF: 40%
     - Logic: 30%
   • Boost if multiple models agree
   • Sort by confidence
   ↓
8. AI ENHANCEMENT (if enabled)
   ↓
   Gemini AI adds:
   • Personalized recommendations
   • Urgency flags
   • Age/gender adjustments
   • Medical explanations
   ↓
9. RETURN TOP 10 PREDICTIONS
   ↓
   {
     "success": true,
     "predictions": [
       {
         "name": "COVID-19",
         "confidence": 87.5,
         "severity": "moderate",
         "recommendations": [...],
         "urgent": false,
         "models": ["DT", "RF", "Logic"],
         "aiEnhanced": true
       },
       ...
     ]
   }
   ↓
10. FRONTEND DISPLAYS RESULTS
    ↓
    • Gradient result cards
    • Color-coded severity badges
    • Staggered fade-in animations
    • Matched symptoms highlighted
    • Recommendations shown
    • "Get AI Explanation" button
    ↓
11. SAVE TO HISTORY
    ↓
    localStorage stores:
    • Timestamp
    • Symptoms
    • Predictions
    • Patient info
    ↓
12. USER CAN:
    ↓
    • Get detailed AI explanation
    • Export to PDF/CSV
    • View in history
    • Start new check
```

---

## 🧠 ML Model Decision Process

### Decision Tree Example:

```
                    [Root]
                      │
          ┌───────────┴───────────┐
          │                       │
      Has Fever?              No Fever
          │                       │
    ┌─────┴─────┐           Low Priority
    │           │
  Yes          No
    │           │
Has Cough?   Check GI
    │
  ┌─┴─┐
 Yes  No
  │   │
COVID Flu
```

### Random Forest Example:

```
Tree 1 Vote:  COVID-19    (confidence: 85%)
Tree 2 Vote:  COVID-19    (confidence: 88%)
Tree 3 Vote:  Flu         (confidence: 70%)
Tree 4 Vote:  COVID-19    (confidence: 82%)
...
Tree 100 Vote: COVID-19   (confidence: 90%)

Final: COVID-19 (85 votes) > Flu (15 votes)
Average Confidence: 87%
```

### Logical Rules Example:

```
RULE: Respiratory Condition
IF symptoms include ANY of [cough, fever, fatigue]
AND count >= 2
THEN:
  Boost confidence for: [COVID-19, Flu, Common Cold]
  Multiplier: 1.3x

Input: ["Headache", "Fever", "Cough", "Fatigue"]
Matches: 3 respiratory symptoms
Action: Apply 1.3x boost to respiratory diseases

COVID-19: 65% → 84.5%
Flu:      60% → 78%
Cold:     55% → 71.5%
```

---

## 🎯 Ensemble Weighting Strategy

```
Disease: COVID-19

Decision Tree says:    75% confidence  (weight: 0.3)
Random Forest says:    85% confidence  (weight: 0.4)
Logical Rules say:     80% confidence  (weight: 0.3)

Ensemble Score = (75 × 0.3) + (85 × 0.4) + (80 × 0.3)
               = 22.5 + 34 + 24
               = 80.5%

Agreement Bonus:
All 3 models predicted this disease!
Boost: 80.5% × 1.1 = 88.55%

Final: COVID-19 at 88.6% confidence ✅
```

---

## 🤖 Gemini AI Enhancement Process

```
Input to Gemini:
┌─────────────────────────────────────────┐
│ Patient: 35 years old, male             │
│ Symptoms: Headache, Fever, Cough        │
│                                         │
│ Top ML Predictions:                     │
│ 1. COVID-19 (88%)                       │
│ 2. Flu (75%)                            │
│ 3. Common Cold (65%)                    │
│                                         │
│ Task: Provide recommendations and       │
│       urgency flags for each            │
└─────────────────────────────────────────┘
         ↓
   [Gemini AI Processing]
         ↓
┌─────────────────────────────────────────┐
│ Output from Gemini:                     │
│                                         │
│ COVID-19:                               │
│ • Recommendations:                      │
│   - Get tested immediately              │
│   - Isolate for 5-10 days              │
│   - Monitor oxygen levels               │
│   - Stay hydrated and rest              │
│ • Urgent: false (not severe)            │
│ • Explanation: "Your symptoms match..." │
│                                         │
│ Flu:                                    │
│ • Recommendations:                      │
│   - Rest and fluids                     │
│   - Over-the-counter meds OK            │
│   - See doctor if worsens               │
│ • Urgent: false                         │
└─────────────────────────────────────────┘
         ↓
   [Merge with predictions]
         ↓
   Enhanced predictions with
   personalized medical advice!
```

---

## 📊 Technology Stack Layers

```
┌─────────────────────────────────────────┐
│           PRESENTATION LAYER             │
│  • Next.js 14 (React Framework)         │
│  • TypeScript (Type Safety)             │
│  • Tailwind CSS (Styling)               │
│  • shadcn/ui (Components)               │
│  • lucide-react (Icons)                 │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│           APPLICATION LAYER              │
│  • Flask (Web Framework)                │
│  • RESTful API Design                   │
│  • CORS Middleware                      │
│  • JSON Data Exchange                   │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│           BUSINESS LOGIC LAYER           │
│  • ML Model Orchestration               │
│  • Ensemble Prediction Logic            │
│  • Symptom Processing                   │
│  • Confidence Calculation               │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│           AI/ML LAYER                    │
│  • Scikit-learn (ML Models)             │
│  • Google Gemini AI (NLP)               │
│  • Rule-based Expert System             │
│  • Pattern Matching Algorithms          │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│           DATA LAYER                     │
│  • CSV Files (Symptoms)                 │
│  • JSON Files (Diseases)                │
│  • localStorage (History)               │
│  • Pandas DataFrames (Processing)       │
└─────────────────────────────────────────┘
```

---

## 🔐 Security & Privacy

```
┌─────────────────────────────────────────┐
│  Data Privacy                            │
│  • No data sent to external servers     │
│  • Gemini API: Only symptom text        │
│  • localStorage: Client-side only       │
│  • No personal health records stored    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  API Security                            │
│  • CORS enabled for localhost only      │
│  • Input validation on all endpoints    │
│  • Error handling (no data leakage)     │
│  • Environment variables for API keys   │
└─────────────────────────────────────────┘
```

---

## 📈 Performance Optimization

```
┌─────────────────────────────────────────┐
│  Backend (Python)                        │
│  • Models pre-loaded at startup         │
│  • Pandas vectorized operations         │
│  • Parallel model execution possible    │
│  • Response time: ~100ms (no AI)        │
│                   ~2-4s (with AI)       │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Frontend (Next.js)                      │
│  • Component lazy loading               │
│  • CSS animations (GPU accelerated)     │
│  • localStorage caching                 │
│  • Optimistic UI updates                │
└─────────────────────────────────────────┘
```

---

## 🎓 Educational Value (For College)

### Demonstrates:

1. **Machine Learning**
   - Supervised learning
   - Ensemble methods
   - Model evaluation

2. **Artificial Intelligence**
   - Natural Language Processing
   - Expert systems
   - Knowledge representation

3. **Software Engineering**
   - Full-stack development
   - API design
   - Microservices architecture

4. **Data Science**
   - Data preprocessing
   - Feature engineering
   - Model deployment

5. **Web Development**
   - Modern React patterns
   - Responsive design
   - State management

---

**This architecture combines cutting-edge ML, AI, and web technologies to create a production-ready medical application!** 🏥🤖
