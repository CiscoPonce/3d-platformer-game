# Arch Underrails

A 3D side‑scrolling platformer built with React, React Three Fiber and Express. Run, jump and crawl across procedurally generated platforms in a cyberpunk city.

## Quick Start

```bash
npm install
npm run dev
# open http://localhost:5000
```

## Build & Run (Production)

```bash
npm run build
npm start
```

## Controls

- Desktop: W/↑/Space to jump, S/↓ to crawl
- Mobile: Swipe up to jump, swipe down to crawl

## Project Structure

- `client/` React + R3F game
- `server/` Express server with Vite middleware in dev and static serving in prod
- `shared/` Drizzle schema (scaffolded)

## Notes

- Obstacles/collisions are scaffolded but not mounted; challenge is platform gaps and tunnels.
- Background sizing adapts to camera so the full `Background_4.png` height is visible.

## Scripts

- `npm run dev`: Express + Vite on port 5000
- `npm run build`: Vite client build + esbuild server bundle
- `npm start`: Run the production server
- `npm run check`: TypeScript type check

## License

MIT
