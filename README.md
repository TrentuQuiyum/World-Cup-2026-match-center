# FIFA World Cup 2026 Match Center

A modern React + Vite football dashboard for the FIFA World Cup 2026. It shows fixtures, live scores, groups, teams, stadiums, knockout rounds, predictions, and tournament stats in a responsive dark dashboard UI.

The app now uses the free WorldCup26 API as its primary data source. It does not require an API key and returns World Cup 2026-specific matches, teams, groups, and stadiums.

## Why WorldCup26

- No API key required for read-only tournament data
- Built specifically for FIFA World Cup 2026
- Includes all 104 fixtures, 48 teams, 12 groups, knockout placeholders, and 16 host venues
- Returns flag URLs and stadium metadata that work well for this dashboard
- Open source project with public docs and endpoints

## Features

- Dashboard with total matches, completed matches, upcoming matches, live matches, goals, and favourite teams
- Match Day Mode with a live-match hero when a match is in play
- Fixture search, filters, sorting, status badges, favourites, predictions, and details
- Live scores view with live-only cards
- 12 group tables with calculated standings
- Team cards, team detail views, favourite teams, and prediction history
- Stadium cards for all 16 World Cup 2026 host venues
- Knockout bracket populated from the API schedule
- Local prediction saving, result comparison, exact score detection, and accuracy stats
- Recharts visualizations for goals, stadium usage, statuses, group points, and prediction accuracy
- localStorage persistence for favourites, predictions, recent teams, and timezone

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- date-fns
- Recharts
- lucide-react
- localStorage
- WorldCup26 API

## Run Locally

```bash
npm install
npm run dev
```

Then open the Vite local URL in your browser.

## Deploy Online

The easiest option for this project is Vercel because `vercel.json` can proxy the free WorldCup26 API in production.

### Deploy With GitHub + Vercel

1. Push this project to a GitHub repository.
2. Go to `https://vercel.com/new`.
3. Import the GitHub repository.
4. Use these settings:
   - Framework Preset: `Vite`
   - Install Command: `npm install`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Deploy.

No environment variables are required unless you want to override the API base URL.

### Deploy With Vercel CLI

```bash
npm install -g vercel
vercel
vercel --prod
```

When prompted, keep the Vite defaults. Vercel will read `vercel.json` and proxy `/api/worldcup26/*` to `https://worldcup26.ir/*`.

## API Setup

No API key is required. By default, the app calls a same-origin Vite proxy:

```text
/api/worldcup26
```

You can override the base URL in `.env`:

```bash
VITE_WORLDCUP26_API_URL=/api/worldcup26
```

The Vite proxy forwards those requests to the free upstream API:

- `https://worldcup26.ir/get/games`
- `https://worldcup26.ir/get/teams`
- `https://worldcup26.ir/get/groups`
- `https://worldcup26.ir/get/stadiums`

The proxy is used because the upstream API works without a key but does not reliably include browser CORS headers for local app origins.

## Fallback Mode

If the API request fails, the app switches to local fallback data and displays `Demo Data Mode`.

The fallback data is for portfolio/demo use only and includes sample matches, teams, groups, and host stadiums.

## Future Improvements

- Player stats
- Notifications
- Calendar export
- PWA mode
- Shareable predictions
