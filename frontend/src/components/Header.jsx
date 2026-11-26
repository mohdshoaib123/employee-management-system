import { Building2, Plus, RotateCcw } from 'lucide-react';
import { DATA_MODE } from '../services/employeeApi';

export default function Header({ onAddClick, onResetDemo, resetting }) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Building2 size={20} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1>BMDU PeopleOps</h1>
              <span
                className={`mode-pill ${
                  DATA_MODE === 'api' ? 'mode-pill--api' : 'mode-pill--mock'
                }`}
                title={
                  DATA_MODE === 'api'
                    ? 'Connected to Express + MongoDB REST API'
                    : 'Running in Local Preview mode (persisted in localStorage)'
                }
              >
                <span className="mode-dot" />
                {DATA_MODE === 'api' ? 'Live API' : 'Local Preview'}
              </span>
            </div>
            <p className="brand-subtitle">Employee Management System</p>
          </div>
        </div>

        <div className="header-actions">
          {DATA_MODE === 'mock' && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onResetDemo}
              disabled={resetting}
              title="Restore sample employees"
            >
              <RotateCcw size={16} className={resetting ? 'spin' : ''} />
              <span className="hide-xs">Reset Sample Data</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddClick}
          >
            <Plus size={18} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>
    </header>
  );
}
