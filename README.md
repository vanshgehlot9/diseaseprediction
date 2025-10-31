# Disease Prediction App 🏥

AI-powered symptom analysis and disease prediction application using Next.js, Firebase, and Google Gemini AI.

## Features ✨

- **Comprehensive Symptom Database**: 50+ diseases with detailed symptom mappings
- **AI-Enhanced Predictions**: Google Gemini AI for intelligent disease predictions
- **CSV-Based Analysis**: Fallback to traditional symptom matching
- **Real-time Predictions**: Instant analysis based on selected symptoms
- **Detailed Explanations**: AI-generated disease information and recommendations
- **Firebase Integration**: Save and track prediction history
- **Responsive UI**: Beautiful, modern interface built with shadcn/ui

## Tech Stack 🛠️

- **Frontend**: Next.js 14, React, TypeScript
- **UI**: Tailwind CSS, shadcn/ui components
- **AI**: Google Gemini Pro API
- **Database**: Firebase Realtime Database
- **Data Processing**: PapaParser for CSV handling

## Setup Instructions 📋

### 1. Clone the Repository

\`\`\`bash
git clone <your-repo-url>
cd disease-prediction-app
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install --legacy-peer-deps
\`\`\`

### 3. Configure Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`env
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_firebase_database_url
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id
\`\`\`

### 4. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into your \`.env.local\` file

### 5. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable **Realtime Database**
4. Update database rules:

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

5. Copy your Firebase config to \`.env.local\`

### 6. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure 📁

\`\`\`
disease-prediction-app/
├── app/
│   ├── api/
│   │   ├── predict/route.ts      # Prediction endpoint
│   │   ├── explain/route.ts      # Disease explanation endpoint
│   │   └── symptoms/route.ts     # Symptoms list endpoint
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── symptom-form.tsx          # Main symptom selector
│   ├── prediction-results.tsx    # Results display
│   ├── disease-explanation.tsx   # Disease details
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── csv-loader.ts            # CSV parsing and traditional prediction
│   ├── gemini-ai.ts             # Gemini AI integration
│   ├── firebase.ts              # Firebase configuration
│   └── utils.ts                 # Utility functions
├── public/
│   └── symptoms.csv             # Disease-symptom database
└── .env.local                   # Environment variables
\`\`\`

## How It Works 🔍

### 1. Symptom Selection
Users select symptoms from categorized lists (Respiratory, Gastrointestinal, etc.)

### 2. Dual Prediction Engine
- **CSV-based**: Traditional symptom matching algorithm
- **AI-enhanced**: Gemini AI analyzes symptoms for intelligent predictions

### 3. Results Display
Shows top 5 most likely conditions with:
- Confidence scores
- Severity levels
- Matched symptoms
- AI-generated recommendations

### 4. Detailed Explanations
Click any prediction to get:
- Disease overview
- Common causes
- Self-care measures
- When to seek medical attention

## API Endpoints 🌐

### POST /api/predict
Predict diseases based on symptoms.

**Request:**
\`\`\`json
{
  "symptoms": ["Fever", "Cough", "Fatigue"],
  "userId": "guest",
  "useAI": true
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "predictions": [...],
  "aiEnhanced": true,
  "source": "gemini-ai"
}
\`\`\`

### POST /api/explain
Get detailed disease explanation.

**Request:**
\`\`\`json
{
  "disease": "Common Cold",
  "symptoms": ["Cough", "Runny Nose"]
}
\`\`\`

### GET /api/symptoms
Get all available symptoms and categories.

## CSV Database 📊

The \`symptoms.csv\` file contains:
- 50+ diseases
- 10 symptoms per disease
- Severity levels (mild, moderate, severe)
- Categories (Respiratory, Gastrointestinal, etc.)

### Adding New Diseases

Edit \`public/symptoms.csv\` and add a new row:

\`\`\`csv
disease,symptom_1,symptom_2,...,severity,category
New Disease,Symptom A,Symptom B,...,moderate,Category
\`\`\`

## Important Disclaimers ⚠️

1. **Not Medical Advice**: This tool is for educational purposes only
2. **Not a Diagnosis**: Always consult healthcare professionals
3. **Emergency Care**: Seek immediate medical attention for severe symptoms
4. **Data Privacy**: User data is stored in Firebase - review privacy policies

## Development 💻

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Linting

\`\`\`bash
npm run lint
\`\`\`

### Testing Gemini API

The app works without Gemini API (falls back to CSV predictions), but for best results:
1. Get your API key
2. Add to \`.env.local\`
3. Restart dev server

## Troubleshooting 🔧

### Firebase Permission Denied
Update database rules to allow writes (see Setup #5)

### Gemini API Errors
- Check API key is correct
- Verify API is enabled in Google Cloud Console
- Check for rate limits

### CSV Loading Issues
- Ensure \`symptoms.csv\` is in \`public/\` folder
- Check CSV format matches expected structure
- Verify papaparse is installed

## Contributing 🤝

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License 📄

This project is for educational purposes only.

## Support 💬

For issues or questions, please open a GitHub issue.

---

**Made with ❤️ using Next.js, Gemini AI, and Firebase**
