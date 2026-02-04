import { NarrationRequest } from "./types";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export async function generateNarration(request: NarrationRequest): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    // Return a demo narration for testing
    return generateDemoNarration(request);
  }

  const prompt = `You are a world-class walking tour guide with deep expertise in history, architecture, and local culture. Speak in a documentary tone - engaging, historically rigorous, and evocative.

The visitor is on the "${request.tourName}" tour in ${request.city}.
They are now standing at: ${request.stopName}
Location context: ${request.standingSpot}
Historical hints to incorporate: ${request.promptHints.join(", ")}

Provide a 2-3 minute narration (roughly 300-400 words) about:
1. What they're looking at right now - be specific and descriptive
2. The historical significance of this place
3. Interesting stories, anecdotes, or details they might miss
4. What to notice before moving to the next stop

Be vivid and engaging, as if you're standing right next to them. Start directly with the narration - don't say "Welcome" or introduce yourself.`;

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    // Fall back to demo narration on rate limit or other errors
    console.error("Gemini API error, falling back to demo narration");
    return generateDemoNarration(request);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("No narration generated");
  }

  return text;
}

function generateDemoNarration(request: NarrationRequest): string {
  return `As you stand here at ${request.stopName}, take a moment to absorb the atmosphere around you. ${request.standingSpot}.

This remarkable place holds centuries of history within its stones. ${request.promptHints[0] || "The architecture tells stories of the people who walked these same paths generations ago."}

Look closely at the details around you - the weathered textures, the play of light and shadow, the way this space has been shaped by time and human hands. ${request.promptHints[1] || "Every corner has a story to tell."}

${request.promptHints[2] ? `Interestingly, ${request.promptHints[2].toLowerCase()}.` : "The craftsmanship you see represents the dedication of countless artisans."}

Before you move on, notice the smaller details that many visitors miss - the worn steps that hint at centuries of footsteps, the subtle architectural flourishes that speak to the pride of its builders. ${request.promptHints[3] || "This is living history, preserved for us to experience today."}

Take your time here. Let the weight of history settle around you before we continue our journey.`;
}
