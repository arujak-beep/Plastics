# Plastic Degradation Explorer

An interactive dashboard comparing five plastic treatment technologies — mechanical recycling, enzymatic depolymerization, catalytic pyrolysis, supercritical water, and biotech remediation — across real performance metrics, with a live AI analyst.

Built with Next.js (App Router). The AI analyst runs through a serverless route so your Anthropic API key stays on the server and never reaches the browser.

---

## Run it locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a file named `.env.local` in the project root with your key:
   ```
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```
   Get a key at https://console.anthropic.com/
3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

The dashboard works fully without a key. Only the "AI Analyst" tab needs it.

---

## Deploy to Vercel

You have two routes. The dashboard (Git) route is recommended because every future edit auto-deploys.

### Option A — via GitHub (recommended)

1. Create a new repository on GitHub (e.g. `plastic-degradation-explorer`).
2. From this project folder, push the code:
   ```bash
   git init
   git add .
   git commit -m "Plastic Degradation Explorer"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/plastic-degradation-explorer.git
   git push -u origin main
   ```
3. Go to https://vercel.com, sign in, and click **Add New… > Project**.
4. **Import** your GitHub repo. Vercel auto-detects Next.js — leave all build settings at their defaults.
5. Before deploying, open **Environment Variables** and add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your key (`sk-ant-...`)
   - Apply to Production, Preview, and Development.
6. Click **Deploy**. In about a minute you get a live URL like `your-project.vercel.app`.

Any later `git push` to `main` redeploys automatically.

### Option B — via Vercel CLI (no GitHub)

1. Install the CLI and log in:
   ```bash
   npm install -g vercel
   vercel login
   ```
2. From the project folder, run:
   ```bash
   vercel
   ```
   Accept the defaults when prompted.
3. Add your key, then promote to production:
   ```bash
   vercel env add ANTHROPIC_API_KEY
   vercel --prod
   ```

---

## Embedding in Substack

Substack doesn't allow full iframes in posts, so the cleanest approach is to add a button/link in your post pointing to the live Vercel URL. If you later move to a custom domain, you can add a subdomain like `explorer.astheground truth.com` in Vercel under **Settings > Domains**.

---

## Updating the data

- Methods, metrics, and scores live in `components/Explorer.jsx` (the `METHODS` array).
- Recent developments live in the same file (`DEVELOPMENTS` array) and also in `app/api/analyze/route.js` (the `METHOD_CORPUS` string the AI reads from). Update both if you change the underlying facts, so the AI answers stay consistent with the dashboard.

---

## Notes on the numbers

Hard figures are from public reporting, 2024–2026 (company disclosures, trade press, NREL modeling). The 1–100 dimension scores are editorial ratings for visual comparison, not lab measurements. LCA and cost claims in this space are often company-sourced and contested; treat them as orientation, not procurement data.
