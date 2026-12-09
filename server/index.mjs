import express from "express";
import pg from "pg";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT || 3000);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://goalflow:goalflow@localhost:5432/goalflow",
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, "../dist");

app.use(express.json({ limit: "1mb" }));

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      target_amount NUMERIC NOT NULL,
      saved_amount NUMERIC NOT NULL DEFAULT 0,
      currency VARCHAR(8) NOT NULL,
      target_date DATE NOT NULL,
      color VARCHAR(24) NOT NULL,
      icon VARCHAR(48) NOT NULL,
      milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

function serializeGoal(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    target: Number(row.target_amount),
    saved: Number(row.saved_amount),
    currency: row.currency,
    date: row.target_date,
    color: row.color,
    icon: row.icon,
    milestones: row.milestones || [],
  };
}

function goalValues(goal) {
  return [
    goal.id,
    goal.name,
    goal.description || "",
    Number(goal.target || 0),
    Number(goal.saved || 0),
    goal.currency,
    goal.date,
    goal.color,
    goal.icon,
    JSON.stringify(goal.milestones || []),
  ];
}

async function upsertGoal(goal) {
  const values = goalValues(goal);
  const result = await pool.query(
    `INSERT INTO goals (id, name, description, target_amount, saved_amount, currency, target_date, color, icon, milestones)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       description = EXCLUDED.description,
       target_amount = EXCLUDED.target_amount,
       saved_amount = EXCLUDED.saved_amount,
       currency = EXCLUDED.currency,
       target_date = EXCLUDED.target_date,
       color = EXCLUDED.color,
       icon = EXCLUDED.icon,
       milestones = EXCLUDED.milestones,
       updated_at = NOW()
     RETURNING *`,
    values,
  );
  return serializeGoal(result.rows[0]);
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, database: "unavailable" });
  }
});

app.get("/api/goals", async (_req, res) => {
  try {
    const result = await pool.query("SELECT * FROM goals ORDER BY created_at DESC");
    res.json({ goals: result.rows.map(serializeGoal) });
  } catch (error) {
    console.error("GET /api/goals", error);
    res.status(503).json({ error: "Database unavailable" });
  }
});

app.post("/api/goals", async (req, res) => {
  try {
    const goal = await upsertGoal(req.body);
    res.status(201).json({ goal });
  } catch (error) {
    console.error("POST /api/goals", error);
    res.status(400).json({ error: "Goal could not be saved" });
  }
});

app.put("/api/goals/:id", async (req, res) => {
  try {
    const goal = await upsertGoal({ ...req.body, id: req.params.id });
    res.json({ goal });
  } catch (error) {
    console.error("PUT /api/goals/:id", error);
    res.status(400).json({ error: "Goal could not be saved" });
  }
});

app.delete("/api/goals/:id", async (req, res) => {
  await pool.query("DELETE FROM goals WHERE id = $1", [req.params.id]);
  res.status(204).end();
});

app.use(express.static(distPath));
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => res.sendFile(path.join(distPath, "index.html")));

initDatabase()
  .then(() => app.listen(port, "0.0.0.0", () => console.log(`GoalFlow API listening on ${port}`)))
  .catch(error => {
    console.error("Database initialization failed", error);
    process.exit(1);
  });
