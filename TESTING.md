# Testing Guide

## How to Test the App

### 1. Start the Development Server
```bash
npm run dev
```

### 2. Open Browser
Go to: http://localhost:3000

### 3. Test Predictions

#### Test Case 1: Simple Symptoms
1. Select: "Fever"
2. Click "Get Predictions"
3. ✅ Should show diseases like: Flu, COVID-19, etc.
4. ✅ Each prediction should have an "id" field
5. Click "Get AI Explanation" on any result
6. ✅ Should show explanation (AI or fallback)

#### Test Case 2: Multiple Symptoms
1. Select: "Fever", "Cough", "Fatigue"
2. Click "Get Predictions"
3. ✅ Should show top 5 predictions with confidence scores
4. ✅ If Gemini API is configured, should show "Recommendations"
5. ✅ No "Disease is required" error

#### Test Case 3: Respiratory Symptoms
1. Select: "Difficulty Breathing", "Chest Pain", "Wheezing"
2. Click "Get Predictions"
3. ✅ Should show respiratory diseases
4. ✅ Severe symptoms should show urgent care warning

### 4. Check Browser Console
Open Developer Tools (F12) and check Console tab:
- ✅ Should see: "Submitting prediction for symptoms: [...]"
- ✅ Should see: "Prediction API response: {...}"
- ✅ Should see: "Predictions set: X results"
- ✅ Should NOT see: "Disease is required" error

### 5. Check Server Logs
In your terminal where npm run dev is running:
- ✅ Should see: "Predict API called with: {...}"
- ✅ Should see: "CSV predictions: X"
- ✅ If using AI: "Using Gemini AI for predictions..."
- ✅ If no AI key: "Using CSV predictions only"

### 6. Test AI Explanation
1. After getting predictions, click "Get AI Explanation"
2. Check console for:
   - "Fetching explanation for: [disease name]"
   - "Explanation API response: {...}"
3. ✅ Should show detailed explanation
4. ✅ No "Disease is required" error

## Expected Response Format

### Prediction Response
```json
{
  "success": true,
  "predictions": [
    {
      "id": "common_cold",
      "name": "Common Cold",
      "confidence": 85,
      "severity": "mild",
      "description": "...",
      "recommendations": ["..."], // if using AI
      "whenToSeeDoctorUrgent": false // if using AI
    }
  ],
  "source": "gemini-ai" // or "csv-database",
  "aiEnhanced": true
}
```

### Explanation Response
```json
{
  "success": true,
  "explanation": "Detailed text about the disease...",
  "aiGenerated": true
}
```

## Troubleshooting

### Error: "Disease is required"
**FIXED!** The API now normalizes predictions to always include `id` and `name` fields.

### No predictions showing
- Check browser console for errors
- Check server logs for API errors
- Verify symptoms.csv exists in public/ folder

### AI not working
- Check .env.local has valid GEMINI_API_KEY
- Restart dev server after adding key
- Check server logs for "Using CSV predictions only"

### Explanation fails
- Check browser console for detailed error
- Check server logs for "Gemini explanation error"
- Should fallback to basic explanation automatically

## Success Indicators

✅ Predictions load without errors
✅ Each prediction has unique ID
✅ Explanations work (AI or fallback)
✅ No "Disease is required" errors
✅ Confidence scores displayed
✅ Severity badges shown
✅ Recommendations appear (if using AI)
✅ Urgent warnings for severe cases
