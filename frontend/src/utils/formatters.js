export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Marketing',
  'Sales',
  'Human Resources',
  'Finance',
  'Operations',
];

export const STATUS_OPTIONS = ['Active', 'Inactive'];

/**
 * Format an ISO or YYYY-MM-DD date string into a readable date (e.g. "15 Jan 2025").
 */
export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Convert an ISO date string into YYYY-MM-DD for HTML date inputs.
 */
export function toDateInputValue(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

/**
 * Compute human-readable tenure from joining date.
 */
export function calculateTenure(dateString) {
  if (!dateString) return '—';
  const start = new Date(dateString);
  if (Number.isNaN(start.getTime())) return '—';

  const now = new Date();
  if (start > now) return 'Upcoming';

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) {
    months -= 1;
  }

  if (months < 1) return 'Less than a month';
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  const parts = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (remainingMonths > 0) {
    parts.push(`${remainingMonths} mo${remainingMonths > 1 ? 's' : ''}`);
  }
  return parts.join(' ');
}

/**
 * Extract up to 2 uppercase initials from a full name.
 */
export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Deterministic subtle avatar color palette based on employee name.
 */
const AVATAR_TONES = [
  { bg: '#E0E7FF', text: '#3730A3' },
  { bg: '#DCFCE7', text: '#166534' },
  { bg: '#FEF3C7', text: '#92400E' },
  { bg: '#FCE7F3', text: '#9D174D' },
  { bg: '#E0F2FE', text: '#075985' },
  { bg: '#F3E8FF', text: '#6B21A8' },
];

export function getAvatarTone(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

/**
 * Validate employee form fields before submission.
 */
export function validateEmployeeForm(values) {
  const errors = {};

  const name = (values.name || '').trim();
  if (!name) {
    errors.name = 'Employee name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  const email = (values.email || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const phone = (values.phone || '').trim();
  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Phone number must contain 10 to 15 digits.';
  }

  const department = (values.department || '').trim();
  if (!department) {
    errors.department = 'Please select a department.';
  }

  const designation = (values.designation || '').trim();
  if (!designation) {
    errors.designation = 'Designation is required.';
  } else if (designation.length < 2) {
    errors.designation = 'Designation must be at least 2 characters.';
  }

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  }

  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = 'Status must be Active or Inactive.';
  }

  return errors;
}
