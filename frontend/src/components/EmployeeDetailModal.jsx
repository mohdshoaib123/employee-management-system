import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  Copy,
  Hash,
  Mail,
  Pencil,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculateTenure,
  formatDate,
  getAvatarTone,
  getInitials,
} from '../utils/formatters';

export default function EmployeeDetailModal({
  employee,
  onClose,
  onEdit,
  onDelete,
}) {
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    if (!employee) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const tone = getAvatarTone(employee.name);
  const isActive = employee.status === 'Active';

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 1600);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <div
      className="modal-backdrop modal-backdrop--drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-emp-name"
      onClick={onClose}
    >
      <aside className="detail-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <span className="drawer-eyebrow">Employee Details</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="detail-hero">
            <span
              className="detail-avatar"
              style={{ backgroundColor: tone.bg, color: tone.text }}
            >
              {getInitials(employee.name)}
            </span>
            <div className="detail-hero-info">
              <h2 id="detail-emp-name">{employee.name}</h2>
              <p>{employee.designation}</p>
              <div className="detail-badges">
                <span className="dept-badge">{employee.department}</span>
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
            </div>
          </div>

          <div className="detail-section">
            <h3>Contact Information</h3>
            <div className="detail-list">
              <div className="detail-item">
                <div className="detail-item-label">
                  <Mail size={15} />
                  <span>Email</span>
                </div>
                <div className="detail-item-val">
                  <a href={`mailto:${employee.email}`}>{employee.email}</a>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy('email', employee.email)}
                    title="Copy email"
                    aria-label="Copy email"
                  >
                    {copiedField === 'email' ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-item-label">
                  <Phone size={15} />
                  <span>Phone</span>
                </div>
                <div className="detail-item-val">
                  <a href={`tel:${employee.phone}`}>{employee.phone}</a>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy('phone', employee.phone)}
                    title="Copy phone number"
                    aria-label="Copy phone number"
                  >
                    {copiedField === 'phone' ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Employment Record</h3>
            <div className="detail-list">
              <div className="detail-item">
                <div className="detail-item-label">
                  <Building2 size={15} />
                  <span>Department</span>
                </div>
                <span className="detail-item-val">{employee.department}</span>
              </div>

              <div className="detail-item">
                <div className="detail-item-label">
                  <Briefcase size={15} />
                  <span>Designation</span>
                </div>
                <span className="detail-item-val">{employee.designation}</span>
              </div>

              <div className="detail-item">
                <div className="detail-item-label">
                  <Calendar size={15} />
                  <span>Joining Date</span>
                </div>
                <span className="detail-item-val">
                  {formatDate(employee.joiningDate)}
                </span>
              </div>

              <div className="detail-item">
                <div className="detail-item-label">
                  <Clock size={15} />
                  <span>Tenure</span>
                </div>
                <span className="detail-item-val">
                  {calculateTenure(employee.joiningDate)}
                </span>
              </div>

              <div className="detail-item">
                <div className="detail-item-label">
                  <Hash size={15} />
                  <span>Record ID</span>
                </div>
                <span className="detail-item-val mono">{employee._id}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onDelete(employee)}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onEdit(employee)}
          >
            <Pencil size={16} />
            <span>Edit Employee</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
