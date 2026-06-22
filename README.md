# FIFA World Cup 2026 Match Center

Live site: https://world-cup-2026-match-center.vercel.app/

A React + Vite dashboard for the 2026 FIFA World Cup.

## Features

- Real World Cup 2026 match data
- Upcoming-match home screen, fixtures, groups, teams, stadiums, and knockout rounds
- Match filters and search
- Dashboard stats
- Password-protected local prediction profiles
- Saved prediction board
- Latest World Cup news tab
- Favourites saved in the browser

## API

Uses the free WorldCup26 API:

```text
https://worldcup26.ir
```

No API key needed.

The app calls it through:

```text
/api/worldcup26
```

If that live endpoint is unavailable, the app falls back to the provider's static GitHub JSON snapshot before using local demo data.

News is pulled from a Google News RSS feed through:

```text
/api/news/world-cup-2026
```

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
