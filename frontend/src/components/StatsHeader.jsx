import React from 'react';
import { Layers, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';

const StatsHeader = ({ stats }) => {
  const { total = 0, completed = 0, pending = 0, overdue = 0, completionRate = 0 } = stats || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Overview Metric Cards */}
      <div className="stats-header">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Tasks</span>
            <span className="stat-value">{total}</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-total">
            <Layers size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{completed}</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-completed">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{pending}</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-pending">
            <Clock size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Overdue</span>
            <span className="stat-value">{overdue}</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-overdue">
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      {/* Progress Track Card */}
      <div className="progress-card">
        <div className="progress-header">
          <span>Completion Rate</span>
          <span style={{ color: 'var(--accent-primary)', fontWeight: '800' }}>{completionRate}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-bar-fill" style={{ width: `${completionRate}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default StatsHeader;
