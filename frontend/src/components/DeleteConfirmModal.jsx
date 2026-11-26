import { useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function DeleteConfirmModal({
  employee,
  deleting,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!employee) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !deleting) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [employee, deleting, onCancel]);

  if (!employee) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={() => !deleting && onCancel()}
    >
      <div
        className="modal-card modal-card--sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="danger-badge-icon">
            <AlertTriangle size={20} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="delete-copy">
          <h2 id="delete-modal-title">Delete employee record?</h2>
          <p>
            Are you sure you want to remove <strong>{employee.name}</strong> (
            {employee.designation})? This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin" />}
            <span>{deleting ? 'Deleting...' : 'Delete Employee'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
