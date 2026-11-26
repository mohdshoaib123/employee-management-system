import {
  AlertTriangle,
  Calendar,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import {
  formatDate,
  getAvatarTone,
  getInitials,
} from '../utils/formatters';

export default function EmployeeTable({
  employees,
  totalCount,
  loading,
  error,
  onRetry,
  onView,
  onEdit,
  onDelete,
  onAddClick,
  onClearFilters,
}) {
  if (loading) {
    return (
      <div className="table-state" aria-busy="true" aria-label="Loading employees">
        <div className="skeleton-list">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="skeleton-row">
              <div className="skeleton-avatar" />
              <div className="skeleton-lines">
                <div className="skeleton-line skeleton-line--lg" />
                <div className="skeleton-line skeleton-line--sm" />
              </div>
              <div className="skeleton-pill" />
              <div className="skeleton-pill" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state empty-state--error" role="alert">
        <div className="empty-icon empty-icon--error">
          <AlertTriangle size={24} />
        </div>
        <h3>Could not load employees</h3>
        <p>{error}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={15} />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  if (totalCount === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Users size={24} />
        </div>
        <h3>No employees added yet</h3>
        <p>
          Start building your organization directory by adding your first
          employee record.
        </p>
        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          <Plus size={16} />
          <span>Add First Employee</span>
        </button>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Users size={24} />
        </div>
        <h3>No matching employees</h3>
        <p>
          Try adjusting your search query, status filter, or department filter.
        </p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClearFilters}
        >
          Clear All Filters
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="table-responsive">
        <table className="employee-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Contact</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => {
              const tone = getAvatarTone(employee.name);
              const isActive = employee.status === 'Active';

              return (
                <tr
                  key={employee._id}
                  className="employee-row"
                  onClick={() => onView(employee)}
                >
                  <td>
                    <div className="emp-identity">
                      <span
                        className="emp-avatar"
                        style={{ backgroundColor: tone.bg, color: tone.text }}
                      >
                        {getInitials(employee.name)}
                      </span>
                      <div className="emp-name-block">
                        <span className="emp-name">{employee.name}</span>
                        <span className="emp-email">{employee.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="emp-phone">{employee.phone}</span>
                  </td>
                  <td>
                    <span className="dept-badge">{employee.department}</span>
                  </td>
                  <td>
                    <span className="emp-designation">
                      {employee.designation}
                    </span>
                  </td>
                  <td>
                    <span className="emp-date">
                      {formatDate(employee.joiningDate)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        isActive
                          ? 'status-badge--active'
                          : 'status-badge--inactive'
                      }`}
                    >
                      <span className="status-dot" />
                      {employee.status}
                    </span>
                  </td>
                  <td
                    className="td-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onView(employee)}
                        title="View details"
                        aria-label={`View details for ${employee.name}`}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onEdit(employee)}
                        title="Edit employee"
                        aria-label={`Edit ${employee.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => onDelete(employee)}
                        title="Delete employee"
                        aria-label={`Delete ${employee.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="mobile-card-list">
        {employees.map((employee) => {
          const tone = getAvatarTone(employee.name);
          const isActive = employee.status === 'Active';

          return (
            <article
              key={employee._id}
              className="mobile-emp-card"
              onClick={() => onView(employee)}
            >
              <div className="mobile-card-top">
                <div className="emp-identity">
                  <span
                    className="emp-avatar"
                    style={{ backgroundColor: tone.bg, color: tone.text }}
                  >
                    {getInitials(employee.name)}
                  </span>
                  <div className="emp-name-block">
                    <span className="emp-name">{employee.name}</span>
                    <span className="emp-designation">
                      {employee.designation}
                    </span>
                  </div>
                </div>
                <span
                  className={`status-badge ${
                    isActive
                      ? 'status-badge--active'
                      : 'status-badge--inactive'
                  }`}
                >
                  <span className="status-dot" />
                  {employee.status}
                </span>
              </div>

              <div className="mobile-card-meta">
                <div>
                  <Mail size={14} />
                  <span>{employee.email}</span>
                </div>
                <div>
                  <Phone size={14} />
                  <span>{employee.phone}</span>
                </div>
                <div>
                  <Calendar size={14} />
                  <span>Joined {formatDate(employee.joiningDate)}</span>
                </div>
              </div>

              <div
                className="mobile-card-footer"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="dept-badge">{employee.department}</span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onView(employee)}
                    aria-label={`View ${employee.name}`}
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onEdit(employee)}
                    aria-label={`Edit ${employee.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onDelete(employee)}
                    aria-label={`Delete ${employee.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
