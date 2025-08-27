# Job Search - Vercel-friendly repo (Final)

This repo contains a minimal but polished job search UI (React + Vite) and a serverless scraping API (in `/api/search.js`) designed to deploy to Vercel as a single-repo app.

## Local dev
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:5173`

## Deploy to Vercel
1. Create a GitHub repo and push this code.
2. In Vercel, import the repo and deploy (it will auto-detect Vite).
3. The API endpoint is `/api/search` — app calls it automatically.

## Notes & limitations
- The serverless API scrapes public RSS feeds and simple company pages. Sites with heavy JS (LinkedIn, Naukri) may not return useful HTML without a headless browser. For those, consider a separate scraping service (Playwright).
- Use responsibly and respect site terms / robots.txt.
