import express from "express";

const app = express();
const port = 3001;

// Middleware to parse JSON request body
app.use(express.json());

// In-memory todo list
let todos = [];

// ✅ GET all todos
app.get("/", (req, res) => {
  res.json({
    message: "Your To-Do List",
    todos: todos,
  });
});

// ✅ Add a new todo
app.post("/data", (req, res) => {
  const { task } = req.body;
  if (!task) {
    return res.status(400).json({ error: "Task is required" });
  }

  const newTodo = {
    id: todos.length + 1,
    task: task,
  };

  todos.push(newTodo);
  res.status(201).json({ message: "Task added", todo: newTodo });
});

// ✅ Delete a todo by ID
app.delete("/delete/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  const deleted = todos.splice(index, 1);
  res.json({ message: "Task deleted", todo: deleted[0] });
});

app.listen(port, () => {
  console.log(`✅ Listening on http://localhost:${port}`);
});
