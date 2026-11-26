import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import {
  DEPARTMENTS,
  STATUS_OPTIONS,
  toDateInputValue,
  validateEmployeeForm,
} from '../utils/formatters';

function getInitialFormState(employee) {
  if (employee) {
    return {
      name: employee.name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      department: employee.department || 'Engineering',
      designation: employee.designation || '',
      joiningDate: toDateInputValue(employee.joiningDate),
      status: employee.status || 'Active',
    };
  }

  return {
    name: '',
    email: '',
    phone: '',
    department: 'Engineering',
    designation: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'Active',
  };
}

export default function EmployeeFormModal({
  mode,
  employee,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => getInitialFormState(employee));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const isEdit = mode === 'edit';
  const departmentList = DEPARTMENTS.includes(values.department)
    ? DEPARTMENTS
    : [values.department, ...DEPARTMENTS].filter(Boolean);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEmployeeForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(values);
    } catch (err) {
      setSubmitError(err?.message || 'Unable to save employee record.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-form-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="modal-card modal-card--form"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="employee-form-title">
              {isEdit ? 'Edit Employee' : 'Add New Employee'}
            </h2>
            <p className="modal-subtitle">
              {isEdit
                ? 'Update employee profile and employment status.'
                : 'Fill in the details below to add a new team member.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="modal-form">
          {submitError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={16} />
              <span>{submitError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="emp-name">
                Employee Name <span className="req">*</span>
              </label>
              <input
                id="emp-name"
                type="text"
                placeholder="e.g. Aarav Sharma"
                value={values.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={errors.name ? 'input-error' : ''}
                autoFocus
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="emp-email">
                Email Address <span className="req">*</span>
              </label>
              <input
                id="emp-email"
                type="email"
                placeholder="name@company.com"
                value={values.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && (
                <span className="field-error">{errors.email}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="emp-phone">
                Phone Number <span className="req">*</span>
              </label>
              <input
                id="emp-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={values.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className={errors.phone ? 'input-error' : ''}
              />
              {errors.phone && (
                <span className="field-error">{errors.phone}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="emp-department">
                Department <span className="req">*</span>
              </label>
              <select
                id="emp-department"
                value={values.department}
                onChange={(e) => handleChange('department', e.target.value)}
                className={errors.department ? 'input-error' : ''}
              >
                {departmentList.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && (
                <span className="field-error">{errors.department}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="emp-designation">
                Designation <span className="req">*</span>
              </label>
              <input
                id="emp-designation"
                type="text"
                placeholder="e.g. Frontend Engineer"
                value={values.designation}
                onChange={(e) => handleChange('designation', e.target.value)}
                className={errors.designation ? 'input-error' : ''}
              />
              {errors.designation && (
                <span className="field-error">{errors.designation}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="emp-joiningDate">
                Joining Date <span className="req">*</span>
              </label>
              <input
                id="emp-joiningDate"
                type="date"
                value={values.joiningDate}
                onChange={(e) => handleChange('joiningDate', e.target.value)}
                className={errors.joiningDate ? 'input-error' : ''}
              />
              {errors.joiningDate && (
                <span className="field-error">{errors.joiningDate}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                Status <span className="req">*</span>
              </label>
              <div className="segmented-control" role="radiogroup" aria-label="Employee status">
                {STATUS_OPTIONS.map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    role="radio"
                    aria-checked={values.status === statusOption}
                    className={`segment-btn ${
                      values.status === statusOption ? 'segment-btn--active' : ''
                    }`}
                    onClick={() => handleChange('status', statusOption)}
                  >
                    {statusOption}
                  </button>
                ))}
              </div>
              {errors.status && (
                <span className="field-error">{errors.status}</span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting && <Loader2 size={16} className="spin" />}
              <span>
                {submitting
                  ? isEdit
                    ? 'Saving...'
                    : 'Creating...'
                  : isEdit
                  ? 'Save Changes'
                  : 'Create Employee'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
