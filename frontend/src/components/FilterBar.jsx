import { Filter, Search, X } from 'lucide-react';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  departmentFilter,
  onDepartmentChange,
  departments,
  counts,
  onClearFilters,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    departmentFilter !== 'All';

  const statusTabs = [
    { key: 'All', label: 'All', count: counts.all },
    { key: 'Active', label: 'Active', count: counts.active },
    { key: 'Inactive', label: 'Inactive', count: counts.inactive },
  ];

  return (
    <div className="filter-bar">
      <div className="filter-left">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search by name, email, phone, role..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search employees"
          />
          {searchQuery && (
            <button
              type="button"
              className="input-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="select-wrap">
          <Filter size={15} className="select-icon" aria-hidden="true" />
          <select
            className="filter-select"
            value={departmentFilter}
            onChange={(e) => onDepartmentChange(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-right">
        <div className="status-tabs" role="tablist" aria-label="Filter by status">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`status-tab ${
                statusFilter === tab.key ? 'status-tab--active' : ''
              }`}
              onClick={() => onStatusChange(tab.key)}
            >
              <span>{tab.label}</span>
              <span className="status-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-text"
            onClick={onClearFilters}
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
