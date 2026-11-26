import { SEED_EMPLOYEES } from '../data/seedEmployees';

const STORAGE_KEY = 'bmdu_ems_employees_v1';
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export const DATA_MODE =
  (import.meta.env.VITE_DATA_MODE || 'mock').toLowerCase() === 'api'
    ? 'api'
    : 'mock';

function delay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeEmployee(emp) {
  return {
    ...emp,
    _id: emp._id || emp.id,
  };
}

function readLocalEmployees() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EMPLOYEES));
      return [...SEED_EMPLOYEES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeEmployee) : [...SEED_EMPLOYEES];
  } catch {
    return [...SEED_EMPLOYEES];
  }
}

function writeLocalEmployees(employees) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

async function handleApiResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const details = payload?.err?.details || payload?.errors;
    const nestedErrors = details?.body || details?.query || details?.params;
    const firstFieldError = nestedErrors
      ? Object.values(nestedErrors).flat()[0]
      : null;
    const message =
      firstFieldError ||
      payload?.err?.message ||
      payload?.message ||
      payload?.error ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export async function getAllEmployees() {
  if (DATA_MODE === 'mock') {
    await delay(260);
    const list = readLocalEmployees();
    return list.sort(
      (a, b) => new Date(b.createdAt || b.joiningDate) - new Date(a.createdAt || a.joiningDate)
    );
  }

  const response = await fetch(`${API_BASE_URL}/employees`, {
    headers: { Accept: 'application/json' },
  });
  const payload = await handleApiResponse(response);
  const items = Array.isArray(payload) ? payload : payload?.data || payload?.employees || [];
  return items.map(normalizeEmployee);
}

export async function createEmployee(employeeInput) {
  const cleanPayload = {
    name: employeeInput.name.trim(),
    email: employeeInput.email.trim().toLowerCase(),
    phone: employeeInput.phone.trim(),
    department: employeeInput.department.trim(),
    designation: employeeInput.designation.trim(),
    joiningDate: employeeInput.joiningDate,
    status: employeeInput.status,
  };

  if (DATA_MODE === 'mock') {
    await delay(280);
    const employees = readLocalEmployees();
    const duplicate = employees.some(
      (item) => item.email.toLowerCase() === cleanPayload.email
    );
    if (duplicate) {
      throw new Error('An employee with this email address already exists.');
    }

    const now = new Date().toISOString();
    const created = {
      _id: `emp_${Date.now()}`,
      ...cleanPayload,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...employees];
    writeLocalEmployees(next);
    return created;
  }

  const response = await fetch(`${API_BASE_URL}/employees`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(cleanPayload),
  });
  const payload = await handleApiResponse(response);
  return normalizeEmployee(payload?.data || payload?.employee || payload);
}

export async function updateEmployee(id, employeeInput) {
  const cleanPayload = {
    name: employeeInput.name.trim(),
    email: employeeInput.email.trim().toLowerCase(),
    phone: employeeInput.phone.trim(),
    department: employeeInput.department.trim(),
    designation: employeeInput.designation.trim(),
    joiningDate: employeeInput.joiningDate,
    status: employeeInput.status,
  };

  if (DATA_MODE === 'mock') {
    await delay(260);
    const employees = readLocalEmployees();
    const index = employees.findIndex((item) => item._id === id);
    if (index === -1) {
      throw new Error('Employee record not found.');
    }

    const duplicate = employees.some(
      (item) => item._id !== id && item.email.toLowerCase() === cleanPayload.email
    );
    if (duplicate) {
      throw new Error('Another employee is already using this email address.');
    }

    const updated = {
      ...employees[index],
      ...cleanPayload,
      updatedAt: new Date().toISOString(),
    };
    employees[index] = updated;
    writeLocalEmployees(employees);
    return updated;
  }

  const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(cleanPayload),
  });
  const payload = await handleApiResponse(response);
  return normalizeEmployee(payload?.data || payload?.employee || payload);
}

export async function deleteEmployee(id) {
  if (DATA_MODE === 'mock') {
    await delay(220);
    const employees = readLocalEmployees();
    const exists = employees.some((item) => item._id === id);
    if (!exists) {
      throw new Error('Employee record not found.');
    }
    writeLocalEmployees(employees.filter((item) => item._id !== id));
    return { deletedId: id };
  }

  const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  await handleApiResponse(response);
  return { deletedId: id };
}

export async function resetMockEmployees() {
  await delay(180);
  writeLocalEmployees([...SEED_EMPLOYEES]);
  return [...SEED_EMPLOYEES];
}
