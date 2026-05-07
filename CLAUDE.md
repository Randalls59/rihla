# Voyai — Claude's Memory File

This file tells Claude everything it needs to know about this project.
It is read at the start of every session. Never delete it. Never ignore it.

---

## Owner

**Randall** — building Voyai, an AI-powered cinematic travel planning app.

---

## ⛔ HARD RULES — CHECK BEFORE EVERY ACTION

### AI Provider: Gemini FREE tier only
- **NEVER use OpenAI.** No `openai` npm package. No calls to `api.openai.com`.
- Use **Google Gemini `gemini-2.0-flash`** — it is free with no credit card required.
- SDK: `@google/generative-ai` (already installed)
- API key env var: `GEMINI_API_KEY`
- Free key at: https://aistudio.google.com/apikey
- Every AI-powered route must have a **mock fallback** that works with no key at all.

### AWS: Free tier only — no surprise bills
- Only provision services with an AWS Free Tier: https://aws.amazon.com/free/
- EC2/EB instance type: `t3.micro` only (free tier). Current env is `t3.micro` ✅
- No: RDS, NAT Gateway, CloudFront (paid tier), ElastiCache, WAF, Shield, or multi-AZ anything.
- Single-instance Elastic Beanstalk only — no load balancer.
- S3 storage stays under 5GB.
- Before creating any new AWS resource, verify it is free tier eligible.

### Maps: MapLibre + CartoDB only
- **Never use Mapbox** — requires paid token, had captcha issues.
- Free tile style: `https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json`
- No token or account needed for CartoDB.

---

## Project Location

```
CORRECT path:  /Users/randallsndobegang/Documents/AI_tripplanner/voyai
WRONG path:    /Users/randallsndobegang/Documents/AI Travel trip planer/voyai
               ↑ trailing space causes npm ENOENT errors — never use this path
```

---

## Running the App

```bash
# Start dev server
cd /Users/randallsndobegang/Documents/AI_tripplanner/voyai && npm run dev
# → http://localhost:3000

# Kill port conflicts before starting
kill -9 $(lsof -ti :3000)
```

---

## Tech Stack

| Layer | What | Free? |
|---|---|---|
| Framework | Next.js 16.2.4 — App Router, Turbopack | ✅ |
| Language | TypeScript 5, strict mode | ✅ |
| Styling | Tailwind CSS 4 + CSS custom properties | ✅ |
| Animation | Framer Motion 12 | ✅ |
| Map | MapLibre GL JS 5 + CartoDB Dark Matter tiles | ✅ free, no token |
| AI — chat | Google Gemini 2.0 Flash streaming | ✅ free tier |
| AI — parse | Google Gemini 2.0 Flash JSON mode | ✅ free tier |
| Icons | Lucide React | ✅ |
| Hosting | AWS Elastic Beanstalk, Node.js 22, AL2023, t3.micro | ✅ free tier |

---

## Environment Variables

File: `/Users/randallsndobegang/Documents/AI_tripplanner/voyai/.env.local`

```
GEMINI_API_KEY=      ← only required key. Get free at aistudio.google.com/apikey
```

**Before every deploy:** run `cat .env.local` — this file was once corrupted with conversation text. Confirm it contains only valid `KEY=value` lines.

---

## AWS Deployment

**Live URL:** `http://voyai-prod.eba-wsgzuezx.us-east-1.elasticbeanstalk.com`

```
Account:     414649800199
IAM User:    randalls_claude_code
Region:      us-east-1
EB App:      voyai
EB Env:      voyai-prod
S3 Bucket:   voyai-eb-deploy-1777159964  (deploy artifacts)
```

### Deploy a new version (step by step)

```bash
# 1. Build
cd /Users/randallsndobegang/Documents/AI_tripplanner/voyai
npm run build

# 2. Zip (exclude heavy folders)
zip -r /tmp/voyai-vN.zip . \
  --exclude "node_modules/*" --exclude ".git/*" \
  --exclude "*.log" --exclude ".next/cache/*"

# 3. Upload to S3
aws s3 cp /tmp/voyai-vN.zip s3://voyai-eb-deploy-1777159964/voyai-vN.zip --region us-east-1

# 4. Register version
aws elasticbeanstalk create-application-version \
  --application-name voyai --version-label vN \
  --source-bundle S3Bucket=voyai-eb-deploy-1777159964,S3Key=voyai-vN.zip \
  --region us-east-1

# 5. Deploy
aws elasticbeanstalk update-environment \
  --application-name voyai --environment-name voyai-prod \
  --version-label vN --region us-east-1
```

### Required files in the zip
- `Procfile` → `web: npm start`
- `.ebextensions/nodecommand.config` → environment vars only (no `NodeCommand` — deprecated, causes instant termination)
- `.next/` — built output
- `package.json` + `package-lock.json` — EB installs deps itself

### Add Gemini key to live environment
```bash
aws elasticbeanstalk update-environment \
  --application-name voyai --environment-name voyai-prod \
  --option-settings Namespace=aws:elasticbeanstalk:application:environment,OptionName=GEMINI_API_KEY,Value=YOUR_KEY \
  --region us-east-1
```

### IAM resources (already created — don't recreate)
- Role + Instance Profile: `aws-elasticbeanstalk-ec2-role`
- Policies attached: `AWSElasticBeanstalkWebTier`, `AWSElasticBeanstalkWorkerTier`, `AWSElasticBeanstalkMulticontainerDocker`

---

## AI Integration Patterns

### Gemini streaming chat (`/api/chat/route.ts`)
```ts
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  systemInstruction: SYSTEM,
})
// Gemini uses role:"model" not role:"assistant" — convert history on input
const history = messages.slice(0, -1).map(m => ({
  role: m.role === "assistant" ? "model" : "user",
  parts: [{ text: m.content }],
}))
const chat = model.startChat({ history })
const result = await chat.sendMessageStream(lastMessage)
for await (const chunk of result.stream) { yield chunk.text() }
```

### Gemini structured JSON parse (`/api/parse-trip/route.ts`)
```ts
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    responseMimeType: "application/json",  // guaranteed JSON output
    temperature: 0,
  },
})
```

### Intent complete signal
AI includes `[INTENT_COMPLETE]` token at end of message when it has enough info.
Server strips it and sends `{ type: "done", intent }` event to client.

### Mock fallback pattern (both routes)
```ts
if (!process.env.GEMINI_API_KEY) {
  return mockResult  // regex parser or pre-written replies
}
// real Gemini path
```

---

## Streaming Architecture

### Event format (newline-delimited JSON over `text/event-stream`)
```
{ "type": "delta",    "text": "..." }    ← word chunks while streaming
{ "type": "done",     "intent": {...} }  ← AI has full trip intent
{ "type": "need_more" }                  ← AI needs more info from user
{ "type": "error",    "message": "..." }
```

### Server pattern
```ts
const stream = new ReadableStream({
  async start(controller) {
    const send = (obj) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"))
    // stream chunks → send done or need_more
    controller.close()
  }
})
return new Response(stream, { headers: { "Content-Type": "text/event-stream" } })
```

---

## Map Setup

```ts
// In JourneyMap.tsx — dynamic import prevents SSR crash
const MB = await import("maplibre-gl")

// Free tile style — no token needed
const map = new MB.Map({
  style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  ...
})
```

**Critical:** `import "maplibre-gl/dist/maplibre-gl.css"` must be in `layout.tsx` or the map renders blank.

---

## CSS Design System

All colours are CSS variables in `globals.css` — never hardcode hex in components.

```
--bg, --surface, --surface-2, --surface-3   backgrounds
--text, --text-2, --text-3                  typography
--accent / --accent-dim / --accent-glow     purple brand (flights)
--gold / --gold-dim                         gold (hotels/premium)
--green / --green-dim                       green (cars/confirm)
```

Card colour identity:
- Flights → purple (`--accent`) 2px top stripe
- Hotels → gold (`--gold`) 2px top stripe
- Cars → green (`--green`) 2px top stripe

---

## Framer Motion Patterns

```ts
// Stagger reveal
const container = { staggerChildren: 0.08, delayChildren: 0.05 }
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }

// Card hover lift
<motion.article whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>

// Conditional renders — always use AnimatePresence + key
<AnimatePresence>
  {show && <motion.div key="unique" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} />}
</AnimatePresence>
```

---

## Common Bugs & Fixes

| Bug | Cause | Fix |
|---|---|---|
| `npm error ENOENT package.json` | Path has trailing space | Use `AI_tripplanner` not `AI Travel trip planer ` |
| Map is blank | MapLibre CSS missing | Import CSS in `layout.tsx` |
| EB env terminates in <30s | No IAM instance profile | Profile `aws-elasticbeanstalk-ec2-role` must exist |
| EB `NodeCommand` error | Deprecated config option | Delete `NodeCommand` from `.ebextensions`, use `Procfile` |
| Amplify 404 after "SUCCEED" | Manual deploy skips build for SSR | Use Elastic Beanstalk instead |
| Gemini returns unstructured text | Wrong config field | Use `responseMimeType: "application/json"` in `generationConfig` |
| `.env.local` has garbage | File corrupted by conversation text | Always `cat .env.local` before deploying |
| Port 3000 conflict | Stale Next.js process | `kill -9 $(lsof -ti :3000)` |

---

## File Structure

```
src/
  app/
    page.tsx                    ← screen state: landing / chat / results
    layout.tsx                  ← Inter font + MapLibre CSS import
    globals.css                 ← all CSS tokens and utility classes
    api/
      chat/route.ts             ← Gemini streaming chat endpoint
      parse-trip/route.ts       ← Gemini structured JSON parse endpoint
  components/
    trip-brief/
      LandingHero.tsx           ← animated landing page
      ChatPanel.tsx             ← streaming chat UI
    results/
      ResultsPage.tsx           ← main results layout
      BestPlanHeader.tsx        ← hero price + breakdown
      FlightCard.tsx            ← purple flight card
      HotelCard.tsx             ← gold hotel card
      CarCard.tsx               ← green car card
      ItineraryTimeline.tsx     ← day-by-day timeline
      RefineActions.tsx         ← refine buttons
    map/
      JourneyMap.tsx            ← MapLibre map with route
    shared/
      AppHeader.tsx
  lib/
    types.ts                    ← TripIntent + all shared interfaces
    mock-data.ts                ← MOCK_TRIP (Tokyo), EXAMPLE_PROMPTS, REFINE_OPTIONS
```
