import React from 'react';
import { CheckSquare, Search, Moon, Sun, Plus } from 'lucide-react';

const Navbar = ({ searchQuery, setSearchQuery, theme, toggleTheme, onOpenCreateModal }) => {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <div className="brand">
          <div className="brand-icon">
            <CheckSquare size={20} />
          </div>
          <span className="brand-title">TaskMaster Pro</span>
        </div>

        {/* Live Search */}
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks, descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Actions */}
        <div className="nav-actions">
          <button
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark/light theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button className="btn-primary" onClick={onOpenCreateModal} aria-label="Create new task">
            <Plus size={18} />
            <span className="btn-label">New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
