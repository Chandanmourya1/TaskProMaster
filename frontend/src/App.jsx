import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import StatsHeader from './components/StatsHeader';
import TaskCard from './components/TaskCard';
import TaskFormModal from './components/TaskFormModal';
import {
  fetchTodos,
  fetchStats,
  createTodo,
  updateTodo,
  toggleTodoComplete,
  deleteTodo,
} from './services/api';
import { CheckSquare, Plus, Filter, SortAsc } from 'lucide-react';

function App() {
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'dark');

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');

  // Data states
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, overdue: 0, completionRate: 0 });
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  // Apply theme dataset
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load Data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        category: selectedCategory,
        priority: priorityFilter,
        status: selectedStatus,
        search: searchQuery,
        sortBy: sortBy,
      };

      const [todosData, statsData] = await Promise.all([
        fetchTodos(params),
        fetchStats(),
      ]);

      setTodos(todosData || []);
      setStats(statsData || { total: 0, completed: 0, pending: 0, overdue: 0, completionRate: 0 });
    } catch (err) {
      console.error('Failed to load tasks data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, priorityFilter, selectedStatus, searchQuery, sortBy]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Create / Edit Handler
  const handleSaveTask = async (taskData) => {
    try {
      if (taskToEdit) {
        const id = taskToEdit._id || taskToEdit.id;
        await updateTodo(id, taskData);
      } else {
        await createTodo(taskData);
      }
      loadData();
    } catch (err) {
      console.error('Failed to save task:', err);
    }
  };

  // Toggle Completion
  const handleToggleComplete = async (id) => {
    try {
      await toggleTodoComplete(id);
      loadData();
    } catch (err) {
      console.error('Failed to toggle task completion:', err);
    }
  };

  // Delete Task
  const handleDeleteTask = async (id) => {
    try {
      await deleteTodo(id);
      loadData();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  // Toggle Subtask
  const handleToggleSubtask = async (taskId, subtaskId) => {
    const task = todos.find((t) => (t._id || t.id) === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map((st) => {
      if ((st._id || st.id) === subtaskId) {
        return { ...st, completed: !st.completed };
      }
      return st;
    });

    try {
      await updateTodo(taskId, { subtasks: updatedSubtasks });
      loadData();
    } catch (err) {
      console.error('Failed to toggle subtask:', err);
    }
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenCreateModal={handleOpenCreateModal}
      />

      {/* Main Container */}
      <main className="app-main">
        {/* Sidebar */}
        <Sidebar
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          stats={stats}
        />

        {/* Content Area */}
        <div className="content-area">
          {/* Analytics Header */}
          <StatsHeader stats={stats} />

          {/* Controls Bar (Filter & Sort) */}
          <div className="controls-bar">
            <div className="filter-group">
              <Filter size={16} style={{ color: 'var(--text-muted)' }} />

              <select
                className="control-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            <div className="filter-group">
              <SortAsc size={16} style={{ color: 'var(--text-muted)' }} />
              <select
                className="control-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Sort by Date Created</option>
                <option value="dueDate">Sort by Due Date</option>
                <option value="priority">Sort by Priority</option>
                <option value="alphabetical">Sort Alphabetically</option>
              </select>
            </div>
          </div>

          {/* Task Grid / Empty State */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Loading tasks...
            </div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <CheckSquare size={32} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>No tasks found</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '360px' }}>
                You don't have any tasks matching the current filter. Create a new task to get started!
              </p>
              <button className="btn-primary" onClick={handleOpenCreateModal}>
                <Plus size={18} />
                <span>Create New Task</span>
              </button>
            </div>
          ) : (
            <div className="task-grid">
              {todos.map((task) => (
                <TaskCard
                  key={task._id || task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onToggleSubtask={handleToggleSubtask}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Task Modal */}
      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}

export default App;
