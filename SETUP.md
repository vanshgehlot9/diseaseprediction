# Setup Instructions

## Quick Start

1. **Install dependencies:**
   \`\`\`bash
   npm install --legacy-peer-deps
   \`\`\`

2. **Get Gemini API Key:**
   - Visit: https://makersuite.google.com/app/apikey
   - Create new API key
   - Copy the key

3. **Update .env.local:**
   - Open \`.env.local\`
   - Replace \`your_gemini_api_key_here\` with your actual API key

4. **Configure Firebase Database Rules:**
   - Go to: https://console.firebase.google.com/project/diseasepredictor-4b2e4/database/diseasepredictor-4b2e4-default-rtdb/rules
   - Replace rules with:
   \`\`\`json
   {
     "rules": {
       "predictions": {
         "$userId": {
           ".read": true,
           ".write": true
         }
       }
     }
   }
   \`\`\`
   - Click "Publish"

5. **Run the app:**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open in browser:**
   http://localhost:3000

## Features Now Available

✅ **CSV-based symptom database** with 50+ diseases
✅ **Gemini AI integration** for intelligent predictions
✅ **Dual prediction engine** (CSV fallback + AI enhancement)
✅ **AI-generated explanations** for each disease
✅ **Firebase integration** for saving predictions
✅ **Categorized symptoms** for easy selection
✅ **Confidence scoring** for all predictions

## What's Changed

1. **New CSV Database**: \`public/symptoms.csv\` with comprehensive disease-symptom mappings
2. **Gemini AI Integration**: Smart predictions using Google's Gemini Pro
3. **Enhanced API Routes**: Updated prediction and explanation endpoints
4. **Better Error Handling**: Graceful fallbacks if AI fails
5. **Type Safety**: Full TypeScript support

## Testing

1. **Without AI** (CSV only):
   - Don't add Gemini API key
   - App will use traditional symptom matching

2. **With AI** (Recommended):
   - Add Gemini API key to .env.local
   - Get enhanced, intelligent predictions
   - Detailed AI-generated explanations

## Troubleshooting

- **"Permission Denied" error**: Update Firebase rules (step 4)
- **AI not working**: Check Gemini API key in .env.local
- **CSV not loading**: Verify symptoms.csv exists in public folder
