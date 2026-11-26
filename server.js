const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readTasks() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

function writeTasks(tasks) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// List tasks. Optional filter: all, pending, completed.
app.get("/api/tasks", (req, res) => {
  const filter = req.query.status || "all";
  if (!["all", "pending", "completed"].includes(filter)) {
    return res.status(400).json({ error: "Invalid status filter." });
  }

  let tasks = readTasks();
  if (filter === "pending") tasks = tasks.filter((task) => !task.completed);
  if (filter === "completed") tasks = tasks.filter((task) => task.completed);

  res.json(tasks);
});

// Create a task.
app.post("/api/tasks", (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!title) {
    return res.status(400).json({ error: "Task title is required." });
  }
  if (title.length > 120) {
    return res.status(400).json({ error: "Task title must be 120 characters or fewer." });
  }

  const tasks = readTasks();
  const task = {
    id: crypto.randomUUID(),
    title,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  writeTasks(tasks);
  res.status(201).json(task);
});

// Update a task's completion state.
app.patch("/api/tasks/:id", (req, res) => {
  if (typeof req.body.completed !== "boolean") {
    return res.status(400).json({ error: "A boolean completed value is required." });
  }

  const tasks = readTasks();
  const task = tasks.find((item) => item.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found." });

  task.completed = req.body.completed;
  writeTasks(tasks);
  res.json(task);
});

// Delete a task.
app.delete("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const remainingTasks = tasks.filter((task) => task.id !== req.params.id);

  if (remainingTasks.length === tasks.length) {
    return res.status(404).json({ error: "Task not found." });
  }

  writeTasks(remainingTasks);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`TaskFlow is running at http://localhost:${PORT}`);
});
