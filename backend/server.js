import express from "express";
import cors from "cors";
import pg from "pg";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

const isRender = process.env.DATABASE_URL.includes("render.com");
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isRender ? { rejectUnauthorized: false } : false,
});

// Tables banao
await pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);
await pool.query(`
  CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);
// Har task ab ek user ka hoga
await pool.query(`
  ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE
`);

await pool.query(`
  CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks (user_id)
`);

// Token banane ka helper
const makeToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Guard: sirf login kiye hue users ko aage jaane do
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "login zaroori hai" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: "token galat ya expire ho gaya" });
  }
}

// Naya account
app.post("/register", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";

  if (!email || password.length < 6) {
    return res.status(400).json({ error: "email aur 6+ akshar ka password do" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id",
      [email, hash]
    );
    res.status(201).json({ token: makeToken(result.rows[0].id) });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "ye email pehle se registered hai" });
    }
    throw err;
  }
});

// Login
app.post("/login", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const user = result.rows[0];

  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return res.status(401).json({ error: "email ya password galat hai" });

  res.json({ token: makeToken(user.id) });
});

// Ab sab task routes guard ke peeche hain
app.get("/tasks", auth, async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM tasks WHERE user_id = $1 ORDER BY id",
    [req.userId]
  );
  res.json(result.rows);
});

app.post("/tasks", auth, async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ error: "text zaroori hai" });

  const result = await pool.query(
    "INSERT INTO tasks (text, user_id) VALUES ($1, $2) RETURNING *",
    [text, req.userId]
  );
  res.status(201).json(result.rows[0]);
});

app.patch("/tasks/:id", auth, async (req, res) => {
  const result = await pool.query(
    "UPDATE tasks SET done = NOT done WHERE id = $1 AND user_id = $2 RETURNING *",
    [req.params.id, req.userId]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: "task nahi mila" });
  }
  res.json(result.rows[0]);
});

app.delete("/tasks/:id", auth, async (req, res) => {
  await pool.query("DELETE FROM tasks WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.userId,
  ]);
  res.status(204).end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server chal raha hai: port ${PORT}`);
});