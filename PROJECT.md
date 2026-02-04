# Walking Tour Guide - Project Documentation

> **AI-powered self-guided walking tours with natural voice narration**

## 🎯 Project Vision

Replicate the experience of having a world-class walking tour guide, but solo. The app guides you through historical sites, tells you where to stand, and narrates fascinating stories about what you're seeing - all with a natural, documentary-style voice.

### Origin Story
This project was born from a workflow the creator used with their father: sharing one AirPod each, using Gemini to generate tour guide narrations, and exploring cities together. The goal is to productize this experience into a polished app.

---

## 🚀 Current Status

### ✅ MVP Complete (v1.0)
- **Live URL**: https://guide-app-three.vercel.app
- **Local Project**: `/Users/serggiomontilva/Downloads/guide-app`

### Working Features
| Feature | Status | Notes |
|---------|--------|-------|
| Tour Selection | ✅ | Home page with tour cards |
| GPS Location Tracking | ✅ | Real-time distance to stops |
| AI Narration (Gemini) | ✅ | With fallback demo narration |
| Text-to-Speech (ElevenLabs) | ✅ | Natural voice, ~1 min audio |
| Audio Player | ✅ | Play/pause, progress bar, scrubbing |
| Stop Navigation | ✅ | Previous/Next, progress indicator |
| Open in Maps | ✅ | Google Maps directions |
| PWA Support | ✅ | Installable on mobile |
| Vercel Deployment | ✅ | Auto-deploys from CLI |

### Sample Tours Included
1. **Historic Old San Juan** (Puerto Rico) - 5 stops
2. **Barcelona Gothic Quarter** (Spain) - 4 stops

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| PWA | next-pwa |
| AI/LLM | Google Gemini API (gemini-2.0-flash) |
| Text-to-Speech | ElevenLabs API (eleven_turbo_v2_5) |
| Location | Browser Geolocation API |
| Hosting | Vercel |

---

## 📁 Project Structure

```
guide-app/
├── app/
│   ├── layout.tsx              # Root layout, PWA meta tags
│   ├── page.tsx                # Home page - tour selection
│   ├── globals.css             # Global styles
│   ├── tour/[id]/
│   │   └── page.tsx            # Tour view - main experience
│   └── api/
│       ├── narration/route.ts  # Gemini API endpoint
│       └── speech/route.ts     # ElevenLabs TTS endpoint
├── components/
│   ├── TourCard.tsx            # Tour preview card
│   ├── StopView.tsx            # Current stop display
│   ├── AudioPlayer.tsx         # Audio controls
│   ├── ProgressBar.tsx         # Tour progress indicator
│   └── useGeolocation.ts       # GPS hook
├── lib/
│   ├── types.ts                # TypeScript interfaces
│   ├── tours.ts                # Tour data utilities
│   ├── gemini.ts               # Gemini API client
│   ├── elevenlabs.ts           # ElevenLabs API client
│   └── geolocation.ts          # Distance calculations
├── data/
│   └── tours.json              # Pre-loaded tour definitions
├── public/
│   ├── manifest.json           # PWA manifest
│   └── icons/                  # App icons
├── .env.local                  # API keys (not in git)
├── next.config.ts              # Next.js + PWA config
├── package.json
└── PROJECT.md                  # This file
```

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root:

```env
# Gemini API - Get from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key

# ElevenLabs API - Get from: https://elevenlabs.io/
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB
```

### Voice IDs (ElevenLabs)
| Voice | ID | Style |
|-------|-----|-------|
| Adam | `pNInz6obpgDQGcFmaJgB` | Deep, narrative (default) |
| Antoni | `ErXwobaYiN019PkySvjV` | Warm, storytelling |
| Rachel | `21m00Tcm4TlvDq8ikWAM` | Clear, professional |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Gemini API key
- ElevenLabs API key

### Local Development

```bash
# Clone or navigate to project
cd /path/to/guide-app

# Install dependencies
npm install

# Create .env.local with your API keys
cp .env.example .env.local  # then edit with your keys

# Start development server
npm run dev

# Open http://localhost:3000
```

### Deploy to Vercel

```bash
# Login to Vercel (first time only)
npx vercel login

# Deploy
npx vercel --prod

# Add environment variables (first time only)
npx vercel env add GEMINI_API_KEY production
npx vercel env add ELEVENLABS_API_KEY production
npx vercel env add ELEVENLABS_VOICE_ID production
```

---

## 📊 Data Model

### Tour
```typescript
interface Tour {
  id: string;           // URL slug, e.g., "old-san-juan"
  name: string;         // Display name
  city: string;         // City, Country
  description: string;  // Brief description
  duration: string;     // e.g., "2 hours"
  distance: string;     // e.g., "2.5 km"
  stops: Stop[];
}
```

### Stop
```typescript
interface Stop {
  id: string;
  name: string;         // Place name
  location: {
    lat: number;
    lng: number;
  };
  address: string;
  standingSpot: string; // Where exactly to stand
  promptHints: string[]; // Context hints for AI narration
}
```

### Adding a New Tour
Edit `data/tours.json`:
```json
{
  "id": "your-tour-id",
  "name": "Your Tour Name",
  "city": "City, Country",
  "description": "Brief description of the tour",
  "duration": "1.5 hours",
  "distance": "2 km",
  "stops": [
    {
      "id": "stop-1",
      "name": "First Stop Name",
      "location": { "lat": 40.7128, "lng": -74.0060 },
      "address": "123 Main St",
      "standingSpot": "Stand facing the main entrance",
      "promptHints": [
        "Built in 1920",
        "Art Deco architecture",
        "Famous resident: Someone Important"
      ]
    }
  ]
}
```

---

## 🧠 AI Prompting Strategy

### Narration Generation (Gemini)
The app uses a carefully crafted prompt to generate documentary-style narrations:

```
You are a world-class walking tour guide with deep expertise in history,
architecture, and local culture. Speak in a documentary tone - engaging,
historically rigorous, and evocative.

The visitor is on the "{tourName}" tour in {city}.
They are now standing at: {stopName}
Location context: {standingSpot}
Historical hints to incorporate: {promptHints}

Provide a 2-3 minute narration (roughly 300-400 words) about:
1. What they're looking at right now - be specific and descriptive
2. The historical significance of this place
3. Interesting stories, anecdotes, or details they might miss
4. What to notice before moving to the next stop

Be vivid and engaging, as if you're standing right next to them.
Start directly with the narration - don't say "Welcome" or introduce yourself.
```

### Key Prompt Engineering Notes
- **promptHints** are crucial - they give the AI specific facts to weave into the narrative
- The "documentary tone" instruction produces consistent, high-quality output
- Asking for specific word count helps control TTS costs
- "Don't say Welcome" prevents repetitive intros

---

## 💰 API Costs & Limits

### Gemini API
- **Free tier**: 60 requests/minute, 1500 requests/day
- **Model**: `gemini-2.0-flash` (fast, cost-effective)
- **Fallback**: Demo narration when rate limited

### ElevenLabs API
- **Free tier**: 10,000 characters/month (~15-20 narrations)
- **Model**: `eleven_turbo_v2_5` (required for free tier)
- **Paid**: $5/month for 30,000 characters

### Cost Optimization Ideas
- Cache narrations in localStorage
- Pre-generate narrations for popular tours
- Offer "text-only" mode without TTS

---

## 🗺 Roadmap

### Phase 2: Explore Mode / "Modo Curioso" ⭐ Priority
**Vision**: When waiting for a bus or just wandering, the app detects your location and tells you interesting facts about your surroundings.

**How it works**:
1. User taps "Explore" (or auto-activates when stationary 2+ min)
2. App gets GPS coordinates
3. Uses Places API to identify nearby points of interest
4. Gemini generates fascinating facts about the area
5. TTS narrates the discovery

**Technical Requirements**:
- Google Places API (or OpenStreetMap/Overpass)
- Reverse geocoding for city/neighborhood
- New `/explore` page
- Stationary detection logic

**Prompt concept**:
```
The user is at [lat, lng] in [city]. Nearby points of interest:
- [Building] (100m away)
- [Plaza] (200m away)

Tell them something fascinating about this area - a historical event,
architectural detail, local legend, or interesting fact they probably
don't know. Keep it to 1-2 minutes of narration.
```

### Phase 3: Photo Q&A
- Snap a photo of something interesting
- Ask questions about it via Gemini Vision
- "What style of architecture is this?"
- "When was this building constructed?"

### Phase 4: Tour Scraping
- Paste a GuruWalk URL
- App extracts stops and locations
- Auto-generates tour data

### Phase 5: User-Created Tours
- UI to create custom tours
- Save to cloud (Supabase?)
- Share tours with others

### Phase 6: Offline Mode
- Pre-download tours
- Cache narrations and audio
- Works without internet

### Phase 7: Multi-language
- Spanish, French, Portuguese narrations
- Auto-detect user language
- Translate existing tours

---

## 🐛 Known Issues & Fixes

### Issue: Gemini rate limit exceeded
**Symptom**: Narration shows demo text instead of AI-generated
**Cause**: Free tier daily quota exceeded
**Fix**: Wait 24 hours or upgrade to paid tier

### Issue: Audio shows 0:00 duration
**Symptom**: Player appears but no duration/progress
**Cause**: Browser didn't load audio metadata
**Fix**: Fixed in AudioPlayer.tsx with proper event listeners

### Issue: ElevenLabs model deprecated
**Symptom**: "model_deprecated_free_tier" error
**Fix**: Changed from `eleven_monolingual_v1` to `eleven_turbo_v2_5`

---

## 🔧 Key Code Snippets

### Distance Calculation (Haversine)
```typescript
// lib/geolocation.ts
export function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (point1.lat * Math.PI) / 180;
  const φ2 = (point2.lat * Math.PI) / 180;
  const Δφ = ((point2.lat - point1.lat) * Math.PI) / 180;
  const Δλ = ((point2.lng - point1.lng) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) ** 2 +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}
```

### Proximity Detection
```typescript
// 50 meters = "arrived"
const isNearby = calculateDistance(userLocation, stopLocation) <= 50;
```

---

## 📱 Testing

### Local Testing
```bash
npm run dev
# Open http://localhost:3000
```

### Mock GPS Location (Chrome DevTools)
1. Open DevTools (F12)
2. Click ⋮ → More tools → Sensors
3. Select a location or enter custom coordinates

### Test Coordinates
| Location | Lat | Lng |
|----------|-----|-----|
| Plaza Colón, San Juan | 18.4655 | -66.1057 |
| Barcelona Cathedral | 41.3840 | 2.1761 |

---

## 📞 Support & Contact

**Project Creator**: Sergio Montilva
**Created with**: Claude Code (Anthropic)
**Date**: February 2025

---

## 📄 License

MIT License - Feel free to use, modify, and distribute.
