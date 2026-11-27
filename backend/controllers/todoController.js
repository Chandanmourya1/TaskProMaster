const Todo = require('../models/Todo');
const { getIsConnected } = require('../config/db');

// In-Memory storage fallback data store
let inMemoryTodos = [
  {
    id: '1',
    _id: '1',
    title: 'Complete MERN Todo Project Architecture',
    description: 'Set up Express server, Mongoose models, and React frontend components.',
    category: 'Work',
    priority: 'Urgent',
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    completed: false,
    subtasks: [
      { _id: 's1', title: 'Design Database Schema', completed: true },
      { _id: 's2', title: 'Create REST API routes', completed: true },
      { _id: 's3', title: 'Build React glassmorphic UI', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    _id: '2',
    title: 'Weekly Grocery Shopping',
    description: 'Buy organic vegetables, fruits, almond milk, and coffee beans.',
    category: 'Shopping',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 172800000).toISOString(),
    completed: false,
    subtasks: [
      { _id: 's4', title: 'Apples & Bananas', completed: false },
      { _id: 's5', title: 'Almond Milk', completed: true }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    _id: '3',
    title: 'Morning 5K Jog & Stretching',
    description: 'Daily cardio session for health and vitality.',
    category: 'Health',
    priority: 'High',
    dueDate: new Date().toISOString(),
    completed: true,
    subtasks: [],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

// Helper to format in-memory item
const formatMemoryItem = (item) => {
  const isOverdue = item.dueDate && !item.completed && new Date(item.dueDate) < new Date();
  return { ...item, isOverdue };
};

// @desc    Get all todos with search & filter
// @route   GET /api/todos
const getTodos = async (req, res) => {
  try {
    const { category, priority, status, search, sortBy } = req.query;

    if (getIsConnected()) {
      let query = {};

      if (category && category !== 'All') {
        query.category = category;
      }
      if (priority && priority !== 'All') {
        query.priority = priority;
      }
      if (status === 'completed') {
        query.completed = true;
      } else if (status === 'pending') {
        query.completed = false;
      } else if (status === 'overdue') {
        query.completed = false;
        query.dueDate = { $lt: new Date() };
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      let sortOption = { createdAt: -1 };
      if (sortBy === 'dueDate') {
        sortOption = { dueDate: 1 };
      } else if (sortBy === 'priority') {
        const priorityOrder = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
        // Sorting will be completed in post-processing for custom priority
      } else if (sortBy === 'alphabetical') {
        sortOption = { title: 1 };
      }

      let todos = await Todo.find(query).sort(sortOption);

      if (sortBy === 'priority') {
        const priorityMap = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
        todos.sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority]);
      }

      return res.status(200).json(todos);
    }

    // In-memory fallback filtering
    let filtered = [...inMemoryTodos].map(formatMemoryItem);

    if (category && category !== 'All') {
      filtered = filtered.filter((t) => t.category === category);
    }
    if (priority && priority !== 'All') {
      filtered = filtered.filter((t) => t.priority === priority);
    }
    if (status === 'completed') {
      filtered = filtered.filter((t) => t.completed);
    } else if (status === 'pending') {
      filtered = filtered.filter((t) => !t.completed);
    } else if (status === 'overdue') {
      filtered = filtered.filter((t) => t.isOverdue);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'dueDate') {
      filtered.sort((a, b) => (new Date(a.dueDate || 0) - new Date(b.dueDate || 0)));
    } else if (sortBy === 'priority') {
      const pOrder = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
      filtered.sort((a, b) => pOrder[b.priority] - pOrder[a.priority]);
    } else if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return res.status(200).json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard analytics / statistics
// @route   GET /api/todos/stats
const getStats = async (req, res) => {
  try {
    let todos = [];
    if (getIsConnected()) {
      todos = await Todo.find({});
    } else {
      todos = inMemoryTodos.map(formatMemoryItem);
    }

    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = todos.filter((t) => {
      const isOver = t.dueDate && !t.completed && new Date(t.dueDate) < new Date();
      return isOver;
    }).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.status(200).json({
      total,
      completed,
      pending,
      overdue,
      completionRate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new todo
// @route   POST /api/todos
const createTodo = async (req, res) => {
  try {
    const { title, description, category, priority, dueDate, subtasks } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (getIsConnected()) {
      const newTodo = await Todo.create({
        title,
        description: description || '',
        category: category || 'General',
        priority: priority || 'Medium',
        dueDate: dueDate || null,
        subtasks: subtasks || [],
      });
      return res.status(201).json(newTodo);
    }

    // In-memory creation
    const newMemoryTodo = formatMemoryItem({
      _id: Date.now().toString(),
      id: Date.now().toString(),
      title,
      description: description || '',
      category: category || 'General',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      completed: false,
      subtasks: (subtasks || []).map((s, idx) => ({
        _id: `${Date.now()}_${idx}`,
        title: typeof s === 'string' ? s : s.title,
        completed: s.completed || false,
      })),
      createdAt: new Date().toISOString(),
    });

    inMemoryTodos.unshift(newMemoryTodo);
    res.status(201).json(newMemoryTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update existing todo
// @route   PUT /api/todos/:id
const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, priority, dueDate, completed, subtasks } = req.body;

    if (getIsConnected()) {
      const todo = await Todo.findById(id);
      if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
      }

      if (title !== undefined) todo.title = title;
      if (description !== undefined) todo.description = description;
      if (category !== undefined) todo.category = category;
      if (priority !== undefined) todo.priority = priority;
      if (dueDate !== undefined) todo.dueDate = dueDate;
      if (completed !== undefined) todo.completed = completed;
      if (subtasks !== undefined) todo.subtasks = subtasks;

      const updatedTodo = await todo.save();
      return res.status(200).json(updatedTodo);
    }

    // In-memory update
    const index = inMemoryTodos.findIndex((t) => t._id === id || t.id === id);
    if (index === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    const existing = inMemoryTodos[index];
    const updated = formatMemoryItem({
      ...existing,
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(category !== undefined && { category }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate }),
      ...(completed !== undefined && { completed }),
      ...(subtasks !== undefined && { subtasks }),
    });

    inMemoryTodos[index] = updated;
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Toggle todo completed status
// @route   PATCH /api/todos/:id/toggle
const toggleTodoComplete = async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      const todo = await Todo.findById(id);
      if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
      }
      todo.completed = !todo.completed;
      const updated = await todo.save();
      return res.status(200).json(updated);
    }

    const index = inMemoryTodos.findIndex((t) => t._id === id || t.id === id);
    if (index === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    inMemoryTodos[index].completed = !inMemoryTodos[index].completed;
    res.status(200).json(formatMemoryItem(inMemoryTodos[index]));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete todo
// @route   DELETE /api/todos/:id
const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      const todo = await Todo.findByIdAndDelete(id);
      if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
      }
      return res.status(200).json({ message: 'Todo deleted successfully', id });
    }

    const index = inMemoryTodos.findIndex((t) => t._id === id || t.id === id);
    if (index === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    inMemoryTodos.splice(index, 1);
    res.status(200).json({ message: 'Todo deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTodos,
  getStats,
  createTodo,
  updateTodo,
  toggleTodoComplete,
  deleteTodo,
};
