import React from 'react';
import { Check, Calendar, Edit3, Trash2, AlertCircle } from 'lucide-react';
import SubtaskItem from './SubtaskItem';

const TaskCard = ({ task, onToggleComplete, onEdit, onDelete, onToggleSubtask }) => {
  const {
    _id,
    id,
    title,
    description,
    category = 'General',
    priority = 'Medium',
    dueDate,
    completed,
    subtasks = [],
  } = task;

  const taskId = _id || id;

  // Format category badge class
  const getCategoryClass = (cat) => {
    switch (cat.toLowerCase()) {
      case 'work': return 'badge-work';
      case 'personal': return 'badge-personal';
      case 'shopping': return 'badge-shopping';
      case 'health': return 'badge-health';
      case 'finance': return 'badge-finance';
      default: return 'badge-general';
    }
  };

  // Format priority badge class
  const getPriorityClass = (p) => {
    switch (p.toLowerCase()) {
      case 'urgent': return 'priority-urgent';
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  // Date calculations
  const isOverdue = dueDate && !completed && new Date(dueDate) < new Date();
  const formattedDate = dueDate
    ? new Date(dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: new Date(dueDate).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
      })
    : null;

  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  return (
    <div className={`task-card ${completed ? 'completed' : ''}`}>
      {/* Header */}
      <div className="task-card-header">
        <button
          className={`custom-checkbox ${completed ? 'checked' : ''}`}
          onClick={() => onToggleComplete(taskId)}
          title={completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {completed && <Check size={14} />}
        </button>

        <div className="task-title-group">
          <h3 className="task-title">{title}</h3>
          {description && <p className="task-desc">{description}</p>}
        </div>
      </div>

      {/* Badges & Meta */}
      <div className="task-meta">
        <span className={`badge ${getCategoryClass(category)}`}>{category}</span>
        <span className={`badge ${getPriorityClass(priority)}`}>{priority}</span>

        {dueDate && (
          <span className={`due-badge ${isOverdue ? 'overdue' : ''}`}>
            {isOverdue ? <AlertCircle size={14} /> : <Calendar size={14} />}
            <span>{isOverdue ? `Overdue (${formattedDate})` : formattedDate}</span>
          </span>
        )}
      </div>

      {/* Subtasks Section */}
      {subtasks.length > 0 && (
        <div className="subtasks-section">
          <div className="subtasks-header">
            <span>Checklist</span>
            <span>
              {completedSubtasks}/{subtasks.length}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {subtasks.map((st) => (
              <SubtaskItem
                key={st._id || st.id}
                subtask={st}
                onToggle={(subId) => onToggleSubtask(taskId, subId)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="task-card-footer">
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {completed ? 'Status: Completed' : 'Status: In Progress'}
        </span>

        <div className="action-btns">
          <button className="btn-subtle" onClick={() => onEdit(task)} title="Edit Task">
            <Edit3 size={16} />
          </button>
          <button className="btn-subtle delete" onClick={() => onDelete(taskId)} title="Delete Task">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
