# GoalFlow

GoalFlow is a polished savings-goal dashboard with milestones, animated progress, Recharts momentum visuals, KSH support, dark/light mode, and reduced-motion support.

## Persistent Docker setup

The app now stores goals in PostgreSQL through the Express API instead of relying only on browser LocalStorage. Start the full stack with:

```bash
docker compose up --build
```

Open `http://localhost:3000`. PostgreSQL data is stored in the named `goalflow_pgdata` volume and survives app rebuilds and container restarts. To intentionally delete the database volume, run `docker compose down -v`.

Change the sample database password before exposing the stack publicly. See [DOCKER.md](./DOCKER.md) for the deployment notes and environment variables.

## Local frontend build

Install dependencies and build the frontend with:

```bash
npm install
npm run build
```

The production container runs `server/index.mjs`, which initializes the database schema, exposes `/api/goals` and `/api/health`, and serves the compiled frontend from `dist`.
