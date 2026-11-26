import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import Employee from '../src/models/Employee.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI ||
  'mongodb://127.0.0.1:27017/bmdu_employee_management_test';

let server;
let baseUrl;
let createdId;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Employee Management REST API', () => {
  before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await Employee.deleteMany({});
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health returns service status', async () => {
    const { status, body } = await request('/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });

  it('POST /api/employees validates required fields and formats', async () => {
    const { status, body } = await request('/employees', {
      method: 'POST',
      body: JSON.stringify({
        name: 'A',
        email: 'invalid-email',
        phone: '123',
        department: '',
        designation: '',
        joiningDate: '',
        status: 'Unknown',
      }),
    });

    assert.equal(status, 400);
    assert.equal(body.success, false);
    assert.equal(body.err.code, 'VALIDATION_ERROR');
    assert.equal(body.err.message, 'validation failed');
    assert.ok(Array.isArray(body.err.details.body.name));
    assert.ok(Array.isArray(body.err.details.body.email));
    assert.ok(Array.isArray(body.err.details.body.phone));
    assert.ok(Array.isArray(body.err.details.body.department));
    assert.ok(Array.isArray(body.err.details.body.designation));
    assert.ok(Array.isArray(body.err.details.body.joiningDate));
    assert.ok(Array.isArray(body.err.details.body.status));
  });

  it('GET /api/employees rejects invalid status query parameter via Zod', async () => {
    const { status, body } = await request('/employees?status=InvalidStatus');
    assert.equal(status, 400);
    assert.equal(body.success, false);
    assert.equal(body.err.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(body.err.details.query.status));
  });

  it('POST /api/employees creates a new employee and rejects duplicate email', async () => {
    const payload = {
      name: 'Karan Mehta',
      email: 'karan.mehta@bmdu.in',
      phone: '+91 98100 11223',
      department: 'Engineering',
      designation: 'Backend Engineer',
      joiningDate: '2025-04-01',
      status: 'Active',
    };

    const first = await request('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    assert.equal(first.status, 201);
    assert.equal(first.body.success, true);
    assert.equal(first.body.data.name, 'Karan Mehta');
    assert.equal(first.body.data.email, 'karan.mehta@bmdu.in');
    createdId = first.body.data._id;

    const duplicate = await request('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.success, false);
    assert.equal(duplicate.body.err.code, 'CONFLICT');
  });

  it('GET /api/employees lists employees and supports search/status filters', async () => {
    const all = await request('/employees');
    assert.equal(all.status, 200);
    assert.equal(all.body.count, 1);
    assert.equal(all.body.data[0]._id, createdId);

    const activeSearch = await request('/employees?search=Karan&status=Active');
    assert.equal(activeSearch.status, 200);
    assert.equal(activeSearch.body.count, 1);

    const inactiveFilter = await request('/employees?status=Inactive');
    assert.equal(inactiveFilter.status, 200);
    assert.equal(inactiveFilter.body.count, 0);
  });

  it('GET /api/employees/:id validates ObjectId and handles not found', async () => {
    const invalid = await request('/employees/not-an-id');
    assert.equal(invalid.status, 400);
    assert.ok(Array.isArray(invalid.body.err.details.params.id));

    const missing = await request('/employees/65f000000000000000000000');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.err.code, 'NOT_FOUND');
  });

  it('PUT /api/employees/:id updates employee record', async () => {
    const updated = await request(`/employees/${createdId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Karan Mehta',
        email: 'karan.mehta@bmdu.in',
        phone: '+91 98100 99887',
        department: 'Engineering',
        designation: 'Senior Backend Engineer',
        joiningDate: '2025-04-01',
        status: 'Inactive',
      }),
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.designation, 'Senior Backend Engineer');
    assert.equal(updated.body.data.status, 'Inactive');
  });

  it('DELETE /api/employees/:id removes employee record', async () => {
    const deleted = await request(`/employees/${createdId}`, {
      method: 'DELETE',
    });

    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data.deletedId, createdId);

    const afterDelete = await request(`/employees/${createdId}`);
    assert.equal(afterDelete.status, 404);
  });
});
