# FIFA World Cup 2026 Match Center

A React + Vite dashboard for the 2026 FIFA World Cup.

It pulls real tournament data from the free WorldCup26 API and shows matches, groups, teams, stadiums, knockout rounds, predictions, and stats in one place.

## What It Does

- Shows all 104 World Cup 2026 matches
- Shows all 48 teams and 12 groups
- Shows all 16 host stadiums
- Has fixture filters by team, group, round, status, stadium, and host country
- Has a dashboard with upcoming matches, live matches, completed matches, goals, and favourites
- Has local predictions saved in `localStorage`
- Has group tables calculated from match results
- Has charts for goals, stadium usage, statuses, group points, and prediction stats
- Falls back to local demo data if the API is down

## API

This project uses:

```text
https://worldcup26.ir
```

The useful endpoints are:

```text
/get/games
/get/teams
/get/groups
/get/stadiums
```

No API key is needed.

One thing to know: the API works fine, but direct browser requests can run into CORS problems. So the app calls this instead:

```text
/api/worldcup26
```

Locally, Vite proxies that path to `https://worldcup26.ir`.

On Vercel, `vercel.json` does the same thing in production.

## Tech

- React
- Vite
- JavaScript
- CSS
- date-fns
- Recharts
- lucide-react
- WorldCup26 API

## Run It Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Then open the local Vite URL in the browser.

## Build

```bash
npm run build
```

The build output goes to:

```text
dist
```

## Lint

```bash
npm run lint
```

## Deploy

Use Vercel for this project. GitHub Pages is not a great fit because this app needs the API proxy.

### Vercel Setup

Push the project to GitHub, then import it on Vercel.

Use these settings:

```text
Framework Preset: Vite
Install Command: npm install
Build Command: npm run build
Output Directory: dist
```

No environment variables are required.

Vercel will read `vercel.json` and proxy:

```text
/api/worldcup26/*
```

to:

```text
https://worldcup26.ir/*
```

## Optional Env

You can override the API base URL if needed:

```bash
VITE_WORLDCUP26_API_URL=/api/worldcup26
```

For normal local/Vercel use, you can leave it alone.

## Notes

The API already includes the full 2026 structure: group stage, Round of 32, Round of 16, quarter-finals, semi-finals, third-place match, and final.

Some knockout teams are placeholders until the tournament results decide them. The app keeps those placeholders instead of faking team names.

Predictions are saved only in the browser, so they are personal to whoever is using the app.
