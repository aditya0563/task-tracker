import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

let tasks = [];

// Saare tasks dikhao
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// Naya task banao
app.post("/tasks", (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) {
    return res.status(400).json({ error: "text zaroori hai" });
  }
  const task = { id: Date.now(), text, done: false };
  tasks.push(task);
  res.status(201).json(task);
});

// Task complete / incomplete karo
app.patch("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: "task nahi mila" });
  task.done = !task.done;
  res.json(task);
});

// Task hatao
app.delete("/tasks/:id", (req, res) => {
  tasks = tasks.filter((t) => t.id !== Number(req.params.id));
  res.status(204).end();
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server chal raha hai: port ${PORT}`);
});