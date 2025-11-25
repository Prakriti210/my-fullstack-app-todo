const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Path to our "database" file
const DATA_FILE = path.join(__dirname, 'todos.json');

app.use(cors());
app.use(express.json());

// Helper: load todos from file
function loadTodos() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const content = fs.readFileSync(DATA_FILE, 'utf8');
    if (!content.trim()) return [];
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading todos file:', err);
    return [];
  }
}

// Helper: save todos to file
function saveTodos(todos) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing todos file:', err);
  }
}

// Load todos on server start
let todos = loadTodos();

// If file was empty / missing, start with some defaults
if (todos.length === 0) {
  todos = [
    { id: 1, text: 'Learn full stack basics', completed: false },
    { id: 2, text: 'Build my first project', completed: false },
  ];
  saveTodos(todos);
}

// GET: return all todos
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// POST: add a new todo
app.post('/api/todos', (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required' });
  }

  const newTodo = {
    id: todos.length ? todos[todos.length - 1].id + 1 : 1,
    text: text.trim(),
    completed: false,
  };

  todos.push(newTodo);
  saveTodos(todos); // persist change

  res.status(201).json(newTodo);
});

// PATCH: update text and/or completed status
app.patch('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const { text, completed } = req.body;

  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  if (typeof text === 'string' && text.trim()) {
    todo.text = text.trim();
  }

  if (typeof completed === 'boolean') {
    todo.completed = completed;
  }

  saveTodos(todos); // persist change

  res.json(todo);
});

// DELETE: remove a todo by id
app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);

  const existing = todos.find((t) => t.id === id);
  if (!existing) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  todos = todos.filter((t) => t.id !== id);
  saveTodos(todos); // persist change

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
