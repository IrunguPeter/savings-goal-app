# GoalFlow Docker setup

GoalFlow now uses an Express API backed by PostgreSQL. Goals are stored in the database instead of browser LocalStorage; theme preference remains local to the browser.

Start the stack with:

```bash
docker compose up --build
```

Then open `http://localhost:9090`. The database lives in the named `goalflow_pgdata` volume, so restarting or rebuilding the app does not remove saved goals. To remove all stored data intentionally, run `docker compose down -v`.

Before exposing the stack publicly, change `POSTGRES_PASSWORD` and `DATABASE_URL` in an environment file and use a reverse proxy with TLS. The API exposes `GET /api/health` for readiness checks.
