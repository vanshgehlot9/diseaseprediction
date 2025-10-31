import { NextResponse } from "next/server"
import { getAllUniqueSymptoms, getSymptomsByCategory } from "@/lib/csv-loader"

export async function GET() {
  try {
    const allSymptoms = getAllUniqueSymptoms()
    const categorized = getSymptomsByCategory()

    return NextResponse.json({
      success: true,
      symptoms: allSymptoms,
      categorized,
      total: allSymptoms.length,
    })
  } catch (error) {
    console.error("Error loading symptoms:", error)
    return NextResponse.json(
      { error: "Failed to load symptoms" },
      { status: 500 }
    )
  }
}
