import { initializeApp } from "firebase/app"
import { getDatabase } from "firebase/database"

const firebaseConfig = {
  apiKey: "AIzaSyDaL80GSJz5scQ3EVcEXv36hp5EzEyOF2o",
  authDomain: "diseasepredictor-4b2e4.firebaseapp.com",
  databaseURL: "https://diseasepredictor-4b2e4-default-rtdb.firebaseio.com",
  projectId: "diseasepredictor-4b2e4",
  storageBucket: "diseasepredictor-4b2e4.firebasestorage.app",
  messagingSenderId: "444384225074",
  appId: "1:444384225074:web:f83e0df8091b1d2400192b",
  measurementId: "G-T8FQPB6YK5",
}

const app = initializeApp(firebaseConfig)
export const database = getDatabase(app)
