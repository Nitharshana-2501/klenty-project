require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const taskRoutes = require('./routes/tasks');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use('/api/tasks', taskRoutes);

// 404 for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Centralized error handler — must be registered last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// In-memory store used as fallback when MongoDB is unavailable
let inMemoryTasks = [];
let nextId = 1;

function enableInMemoryMode() {
  const Task = require('./models/Task');

  // Monkey-patch the Task model methods with in-memory equivalents
  Task.find = async function (query = {}) {
    let results = [...inMemoryTasks];

    if (query.$or) {
      const patterns = query.$or;
      results = results.filter((t) =>
        patterns.some((p) => {
          const field = Object.keys(p)[0];
          const regex = p[field].$regex;
          const flags = p[field].$options || '';
          return new RegExp(regex, flags).test(t[field] || '');
        })
      );
    }
    if (query.status) {
      results = results.filter((t) => t.status === query.status);
    }

    // Return chainable sort
    return {
      sort: ({ createdAt }) => {
        results.sort((a, b) =>
          createdAt === 1
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt)
        );
        return Promise.resolve(results);
      },
    };
  };

  Task.findById = async function (id) {
    return inMemoryTasks.find((t) => String(t._id) === String(id)) || null;
  };

  Task.findByIdAndUpdate = async function (id, data, opts) {
    const idx = inMemoryTasks.findIndex((t) => String(t._id) === String(id));
    if (idx === -1) return null;
    inMemoryTasks[idx] = { ...inMemoryTasks[idx], ...data };
    return inMemoryTasks[idx];
  };

  Task.findByIdAndDelete = async function (id) {
    const idx = inMemoryTasks.findIndex((t) => String(t._id) === String(id));
    if (idx === -1) return null;
    const [removed] = inMemoryTasks.splice(idx, 1);
    return removed;
  };

  Task.countDocuments = async function (query = {}) {
    if (!query.status) return inMemoryTasks.length;
    return inMemoryTasks.filter((t) => t.status === query.status).length;
  };

  Task.create = async function (data) {
    const task = {
      _id: String(nextId++),
      title: data.title,
      description: data.description || '',
      status: data.status || 'Pending',
      createdAt: new Date(),
    };
    inMemoryTasks.push(task);
    return task;
  };

  console.warn('⚠️  Running with IN-MEMORY database (data will not persist)');
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    console.log('Falling back to in-memory database...');
    enableInMemoryMode();
    app.listen(PORT, () =>
      console.log(`🚀 Server running on port ${PORT} (in-memory mode)`)
    );
  });
