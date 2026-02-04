import { NextRequest, NextResponse } from "next/server";
import { generateNarration } from "@/lib/gemini";
import { NarrationRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: NarrationRequest = await request.json();

    if (!body.stopName || !body.tourName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const narration = await generateNarration(body);

    return NextResponse.json({ narration });
  } catch (error) {
    console.error("Narration error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate narration" },
      { status: 500 }
    );
  }
}
