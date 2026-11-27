import React from 'react';
import { Check } from 'lucide-react';

const SubtaskItem = ({ subtask, onToggle }) => {
  return (
    <div
      className={`subtask-item ${subtask.completed ? 'completed' : ''}`}
      onClick={() => onToggle(subtask._id || subtask.id)}
      style={{ cursor: 'pointer', userSelect: 'none' }}
    >
      <div className={`custom-checkbox ${subtask.completed ? 'checked' : ''}`} style={{ width: 16, height: 16, borderRadius: 4 }}>
        {subtask.completed && <Check size={12} />}
      </div>
      <span>{subtask.title}</span>
    </div>
  );
};

export default SubtaskItem;
