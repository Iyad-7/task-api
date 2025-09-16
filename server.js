const express = require("express");
const fs = require("fs-extra");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const tasksFile = "./tasks.json";

app.use(cors());
app.use(express.json());

// Load tasks
async function loadTasks() {
  try {
    const data = await fs.readFile(tasksFile, "utf8");
    return JSON.parse(data || "[]");
  } catch {
    return [];
  }
}

// Save tasks
async function saveTasks(tasks) {
  await fs.writeFile(tasksFile, JSON.stringify(tasks, null, 2));
}

// ✅ Task 1: Create new task
app.post("/api/tasks", async (req, res) => {
  const { title, description, priority } = req.body;

  if (!title || !priority) {
    return res.status(400).json({ error: "Title and priority are required." });
  }

  const allowedPriorities = ["low", "medium", "high", "urgent"];
  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({ error: "Priority must be low, medium, high, or urgent." });
  }

  const newTask = {
    taskId: "TASK-" + Date.now(),
    title,
    description: description || "",
    priority,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  try {
    const tasks = await loadTasks();
    tasks.push(newTask);
    await saveTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to create task." });
  }
});

// ✅ Task 2: Get all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await loadTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Failed to load tasks." });
  }
});

app.get("/", (req, res) => {
  res.send("✅ Task API is running...");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
