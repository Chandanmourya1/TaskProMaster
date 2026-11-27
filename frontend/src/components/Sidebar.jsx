import React from 'react';
import { Layers, CheckCircle2, Clock, AlertCircle, Tag, Briefcase, User, ShoppingBag, HeartPulse, DollarSign } from 'lucide-react';

const CATEGORIES = [
  { name: 'All', icon: Layers },
  { name: 'Work', icon: Briefcase },
  { name: 'Personal', icon: User },
  { name: 'Shopping', icon: ShoppingBag },
  { name: 'Health', icon: HeartPulse },
  { name: 'Finance', icon: DollarSign },
  { name: 'General', icon: Tag },
];

const STATUSES = [
  { id: 'all', label: 'All Tasks', icon: Layers },
  { id: 'pending', label: 'Pending', icon: Clock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  { id: 'overdue', label: 'Overdue', icon: AlertCircle },
];

const Sidebar = ({ selectedCategory, setSelectedCategory, selectedStatus, setSelectedStatus, stats }) => {
  return (
    <aside className="sidebar">
      {/* Quick Filters */}
      <div className="sidebar-card">
        <div className="sidebar-title">Status Filter</div>
        <ul className="nav-list">
          {STATUSES.map((status) => {
            const Icon = status.icon;
            const isActive = selectedStatus === status.id;
            let count = 0;
            if (stats) {
              if (status.id === 'all') count = stats.total || 0;
              if (status.id === 'pending') count = stats.pending || 0;
              if (status.id === 'completed') count = stats.completed || 0;
              if (status.id === 'overdue') count = stats.overdue || 0;
            }

            return (
              <li key={status.id}>
                <button
                  className={`nav-item-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedStatus(status.id)}
                >
                  <div className="nav-item-left">
                    <Icon size={18} />
                    <span>{status.label}</span>
                  </div>
                  <span className="nav-badge">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Categories */}
      <div className="sidebar-card">
        <div className="sidebar-title">Categories</div>
        <ul className="nav-list">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.name;

            return (
              <li key={cat.name}>
                <button
                  className={`nav-item-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  <div className="nav-item-left">
                    <Icon size={18} />
                    <span>{cat.name}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
