<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# ⚠️ ALWAYS CHECK THESE BEFORE DOING ANYTHING

These are non-negotiable rules set by Randall. Violating them costs real money or breaks the project.

## 1. AI — Gemini FREE tier only. Never OpenAI.
- Model: `gemini-2.0-flash` (free, no cost)
- SDK: `@google/generative-ai`
- Key env var: `GEMINI_API_KEY`
- Get a free key at: https://aistudio.google.com/apikey
- **Never add `openai` as a dependency. Never call `api.openai.com`. Never suggest a paid AI model.**
- Always include a mock/regex fallback so the app works with no key at all

## 2. AWS — Free tier only. Zero paid services.
- EC2: `t3.micro` or `t2.micro` only (free tier eligible)
- Elastic Beanstalk: single instance, no load balancer, no auto-scaling group with >1 instance
- S3: standard storage, stay well under 5GB free limit
- Never provision: RDS, ElastiCache, NAT Gateway, CloudFront (paid), WAF, Shield, or any service without a free tier
- Before creating ANY AWS resource, confirm it has a free tier at https://aws.amazon.com/free/
- Current EB instance is `t3.micro` ✅ (free tier — already downgraded on 2026-04-25)

## 3. Maps — MapLibre + CartoDB only. Never Mapbox.
- Mapbox requires a paid token and caused captcha issues
- CartoDB Dark Matter tiles are 100% free, no account needed
- Style URL: `https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json`

## 4. Always verify `.env.local` before deploying
- File was corrupted once with conversation text — always run `cat .env.local` and confirm it contains only valid `KEY=value` lines
- Never commit `.env.local` to git

## 5. Always use the correct project path
- CORRECT: `/Users/randallsndobegang/Documents/AI_tripplanner/voyai`
- WRONG: `/Users/randallsndobegang/Documents/AI Travel trip planer/voyai` (trailing space = bash ENOENT errors)

---

# Voyai — Agent Systems & Learned Patterns

Everything documented here was learned the hard way building this project.
Read this before touching any file.

---

## 1. Project Layout

```
/Users/randallsndobegang/Documents/AI_tripplanner/voyai/   ← REAL project (all code lives here)
/Users/randallsndobegang/Documents/AI Travel trip planer/  ← EMPTY shell, ignore it (trailing space in name causes bash path failures)
```

**Always use the `AI_tripplanner` path.** The spaced folder causes `ENOENT` errors when npm tries to resolve `package.json`.

---

## 2. Dev Server

```bash
cd /Users/randallsndobegang/Documents/AI_tripplanner/voyai && npm run dev
```

- Runs on **port 3000** (Next.js 16 Turbopack)
- Check for port conflicts first: `lsof -ti :3000`
- Kill stale servers: `kill -9 $(lsof -ti :3000)` then relaunch
- Logs go to `/tmp/voyai-dev.log` when launched via nohup
- Always run `npm run build` before any deployment to catch TypeScript errors early

---

## 3. Environment Variables

File: `/Users/randallsndobegang/Documents/AI_tripplanner/voyai/.env.local`

```
GEMINI_API_KEY=     ← Google Gemini free tier (aistudio.google.com/apikey)
```

**No Mapbox token needed** — we use MapLibre + CartoDB Dark Matter tiles (completely free, no signup).

**Critical:** The `.env.local` file was corrupted once with conversation text mixed into the value. Always verify it contains only valid key=value pairs before deploying.

---

## 4. AI Integration — Gemini (NOT OpenAI)

We switched from OpenAI to **Google Gemini** (`gemini-2.0-flash`) for cost reasons.

### Chat streaming — `/api/chat/route.ts`
- Uses `@google/generative-ai` SDK
- `model.startChat({ history })` → `chat.sendMessageStream(lastMessage)`
- Gemini history uses `role: "model"` not `"assistant"` — convert on the way in
- Stream yields text chunks via `for await (const chunk of result.stream)`
- Signal intent complete with `[INTENT_COMPLETE]` token in AI response
- **Falls back to mock stream** when `GEMINI_API_KEY` is missing — UI always works

### Structured parse — `/api/parse-trip/route.ts`
- Uses `responseMimeType: "application/json"` in `generationConfig` for guaranteed JSON output
- Model: `gemini-2.0-flash`, temperature: 0
- Pass schema description in the system prompt as plain text — Gemini doesn't support strict JSON Schema like OpenAI Responses API
- **Falls back to regex parser** when `GEMINI_API_KEY` is missing — always returns something usable

### Key detection pattern (both routes)
```ts
if (!process.env.GEMINI_API_KEY) {
  return mock result
}
// real AI path
```

---

## 5. Map — MapLibre GL JS

**Never use Mapbox** in this project — it requires a token and had captcha issues.

```ts
// CartoDB Dark Matter — free, no token, matches our dark UI
const STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
```

- MapLibre is imported **dynamically** (`next/dynamic`) to avoid SSR crashes
- CSS must be imported in `layout.tsx`: `import "maplibre-gl/dist/maplibre-gl.css"`
- Without the CSS import the map renders blank even if tiles load
- Custom marker DOM elements are used instead of default markers for full style control
- Route: GeoJSON LineString with two layers — glow layer + dashed top layer
- `fitBounds` with `duration: 1800` for cinematic pan on load

---

## 6. Streaming Architecture

### Server → Client event format (newline-delimited JSON)
```json
{ "type": "delta",    "text": "word chunk" }
{ "type": "done",     "intent": {...} }
{ "type": "need_more" }
{ "type": "error",    "message": "..." }
```

### Server-side pattern (`ReadableStream`)
```ts
const stream = new ReadableStream({
  async start(controller) {
    function send(obj) {
      controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"))
    }
    // ... yield chunks, then send done/need_more
    controller.close()
  }
})
return new Response(stream, { headers: { "Content-Type": "text/event-stream" } })
```

### Client-side pattern (`ChatPanel.tsx`)
```ts
const reader = res.body.getReader()
while (true) {
  const { done, value } = await reader.read()
  if (done) break
  // parse newline-delimited JSON, update state per event type
}
```

---

## 7. Intent Threading

The AI chat collects trip intent across multiple turns. The final intent must flow from ChatPanel → page.tsx → ResultsPage.

**Two-channel approach:**
1. `window.__voyaiIntent` — side-channel set by ChatPanel before calling `onPlanReady()`
2. Direct prop: `onPlanReady(intent)` passes intent through the callback
3. `ResultsPage` receives `intent` as a prop and uses it to display real data

**Never** rely on a single channel — always have the fallback.

---

## 8. CSS Design System

All tokens defined in `globals.css`:

```css
--bg, --surface, --surface-2, --surface-3       /* backgrounds */
--text, --text-2, --text-3                       /* typography */
--accent, --accent-dim, --accent-glow            /* purple brand */
--gold, --gold-dim                               /* hotel/premium */
--green, --green-dim                             /* car/confirm */
--radius-sm/md/lg/xl/2xl                         /* border radii */
```

**Utility classes:** `.card`, `.glass`, `.btn-ghost`, `.btn-primary`, `.label`, `.gradient-text`, `.shimmer`, `.pill`, `.pill-accent`, `.pill-gold`, `.pill-green`

**Card colour identity system:**
- Flight cards → purple (`--accent`) top stripe
- Hotel cards → gold (`--gold`) top stripe
- Car cards → green (`--green`) top stripe

**Never hardcode hex colours in component files.** Always use CSS variables.

---

## 9. Animation Patterns (Framer Motion v12)

### Stagger reveal (used everywhere in ResultsPage)
```ts
const stagger = { staggerChildren: 0.08, delayChildren: 0.05 }
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }
<motion.div variants={stagger} initial="hidden" animate="show">
  <motion.div variants={item}>...</motion.div>
</motion.div>
```

### Card hover lift
```ts
<motion.article whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
```

### AnimatePresence — always wrap conditional renders
```ts
<AnimatePresence>
  {showToast && <motion.div key="toast" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} />}
</AnimatePresence>
```

**Framer Motion v12 breaking change:** some `motion.*` variants changed. Always check the actual installed version in `node_modules/framer-motion/package.json` before using new APIs.

---

## 10. AWS Deployment — Elastic Beanstalk

**Platform:** `64bit Amazon Linux 2023 v6.10.1 running Node.js 22`
**Environment:** `voyai-prod` (app name: `voyai`, region: `us-east-1`)
**Live URL:** `http://voyai-prod.eba-wsgzuezx.us-east-1.elasticbeanstalk.com`

### Required IAM resources (must exist before env creation)
- Role: `aws-elasticbeanstalk-ec2-role` with policies:
  - `AWSElasticBeanstalkWebTier`
  - `AWSElasticBeanstalkMulticontainerDocker`
  - `AWSElasticBeanstalkWorkerTier`
- Instance profile: `aws-elasticbeanstalk-ec2-role` (same name as role)

### Deployment zip checklist
```bash
zip -r deploy.zip . \
  --exclude "node_modules/*" \
  --exclude ".git/*" \
  --exclude "*.log" \
  --exclude ".next/cache/*"
```
Then upload to S3 and reference via `create-application-version`.

### Required files in zip
- `Procfile` — `web: npm start`
- `.ebextensions/nodecommand.config` — env vars only (PORT, NODE_ENV)
- `.next/` — built artifacts
- `package.json` + `package-lock.json` — EB runs `npm ci`

### What NOT to put in `.ebextensions`
`NodeCommand` is **deprecated** in AL2023 Node.js platform — it causes `ConfigurationValidationException` and silently terminates the environment. Use `Procfile` instead.

### Deploy a new version
```bash
# 1. Build
npm run build

# 2. Zip + upload to S3
zip -r /tmp/voyai-vN.zip . --exclude "node_modules/*" --exclude ".git/*" --exclude ".next/cache/*"
aws s3 cp /tmp/voyai-vN.zip s3://voyai-eb-deploy-1777159964/voyai-vN.zip --region us-east-1

# 3. Create version + deploy
aws elasticbeanstalk create-application-version \
  --application-name voyai --version-label vN \
  --source-bundle S3Bucket=voyai-eb-deploy-1777159964,S3Key=voyai-vN.zip \
  --region us-east-1

aws elasticbeanstalk update-environment \
  --application-name voyai --environment-name voyai-prod \
  --version-label vN --region us-east-1
```

### Amplify manual deploy DOES NOT work for SSR
Amplify manual deployment (create-deployment + start-deployment) does not run a build. It expects pre-built artifacts in a proprietary format. For any app with API routes or SSR, use Elastic Beanstalk, not Amplify manual deploy.

---

## 11. AWS Account

- **Account ID:** `414649800199`
- **IAM User:** `randalls_claude_code`
- **Region:** `us-east-1`
- **S3 bucket (deploy artifacts):** `voyai-eb-deploy-1777159964`

---

## 12. Common Failure Patterns & Fixes

| Symptom | Root cause | Fix |
|---|---|---|
| `npm error ENOENT package.json` | Bash can't resolve path with trailing space in `"AI Travel trip planer "` | Always use `AI_tripplanner` path |
| Map renders blank | MapLibre CSS not imported | Add `import "maplibre-gl/dist/maplibre-gl.css"` to `layout.tsx` |
| EB environment terminates in <30s | Missing IAM instance profile | Create `aws-elasticbeanstalk-ec2-role` profile first |
| EB environment terminates with `NodeCommand` error | Deprecated option in `.ebextensions` | Use `Procfile` only, remove `NodeCommand` from config |
| Amplify shows 404 after "SUCCEED" | Manual deploy doesn't run builds for SSR | Switch to Elastic Beanstalk |
| AI response has no structure | Gemini ignores JSON schema in wrong field | Use `responseMimeType: "application/json"` in `generationConfig` |
| `.env.local` contains garbage | Assistant conversation output leaked into file | Check with `cat .env.local` before every deploy |
| Port 3000 conflict on `npm run dev` | Old server still running from different project folder | `kill -9 $(lsof -ti :3000)` |

---

## 13. Stack Reference

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 16.2.4 (App Router, Turbopack) | API routes are in `src/app/api/*/route.ts` |
| Language | TypeScript 5 | Strict mode on |
| Styling | Tailwind CSS 4 + CSS custom properties | Tokens in `globals.css` |
| Animation | Framer Motion 12 | v12 has breaking changes vs v10 |
| Map | MapLibre GL JS 5 + CartoDB Dark Matter | No token needed |
| AI | Google Gemini 2.0 Flash | Free tier, `@google/generative-ai` SDK |
| Icons | Lucide React | |
| Hosting | AWS Elastic Beanstalk (Node.js 22 / AL2023) | |
| Deploy artifacts | S3: `voyai-eb-deploy-1777159964` | |
