const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI).then(() => console.log('MongoDB connected')).catch(err => console.log(err));

// Task Schema
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  dueDate: { type: Date, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  category: { type: String, required: true }, // e.g., 'Work', 'Personal'
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', taskSchema);

// Routes
// Get all tasks (with optional filters)
app.get('/api/tasks', async (req, res) => {
  const { category, priority, status, sortBy } = req.query;
  let query = {};
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (status) query.status = status;

  let tasks = await Task.find(query);
  if (sortBy === 'dueDate') tasks = tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  if (sortBy === 'priority') tasks = tasks.sort((a, b) => ['high', 'medium', 'low'].indexOf(a.priority) - ['high', 'medium', 'low'].indexOf(b.priority));

  // Check for reminders (due in 1 day)
  const now = new Date();
  tasks.forEach(task => {
    if (task.status === 'pending' && new Date(task.dueDate) - now <= 24 * 60 * 60 * 1000) {
      console.log(`Reminder: Task "${task.title}" due soon!`); // In production, send email
    }
  });

  res.json(tasks);
});

// Create task
app.post('/api/tasks', async (req, res) => {
  const task = new Task(req.body);
  await task.save();
  res.status(201).json(task);
});

// Update task
app.put('/api/tasks/:id', async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// Delete task
app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: 'Task deleted' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));