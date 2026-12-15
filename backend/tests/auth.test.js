const test = require('node:test');
const assert = require('node:assert/strict');

process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '1';
process.env.REQUIRE_DB = 'false';
process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD = 'admin123';
process.env.JWT_SECRET = 'student-auth-test-secret';

const app = require('../server');

test('students can register and access only their own fee account', async () => {
  await app.initializeDatabase();
  const server = app.listen(0);

  try {
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'student-test',
        password: 'student-pass-123',
        name: 'Test Student',
        className: 'Grade 10',
        contact: '',
      }),
    });

    assert.equal(registration.status, 201);

    const duplicateRegistration = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'student-test',
        password: 'student-pass-123',
        name: 'Test Student',
        className: 'Grade 10',
      }),
    });
    assert.equal(duplicateRegistration.status, 409);

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'student-test', password: 'student-pass-123' }),
    });
    assert.equal(login.status, 200);
    const loginData = await login.json();
    assert.equal(loginData.user.role, 'student');

    const studentHeaders = { Authorization: `Bearer ${loginData.token}` };
    const adminDashboard = await fetch(`${baseUrl}/api/students`, { headers: studentHeaders });
    assert.equal(adminDashboard.status, 403);

    const ownAccount = await fetch(`${baseUrl}/api/student/me`, { headers: studentHeaders });
    assert.equal(ownAccount.status, 200);
    const accountData = await ownAccount.json();
    assert.equal(accountData.student.name, 'Test Student');
    assert.equal(accountData.student.status, 'Pending');

    const forbiddenFeeUpdate = await fetch(`${baseUrl}/api/students/${accountData.student.id}/fee`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...studentHeaders,
      },
      body: JSON.stringify({ monthlyFee: 2500 }),
    });
    assert.equal(forbiddenFeeUpdate.status, 403);

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminData = await adminLogin.json();
    const feeUpdate = await fetch(`${baseUrl}/api/students/${accountData.student.id}/fee`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminData.token}`,
      },
      body: JSON.stringify({ monthlyFee: 2500 }),
    });
    assert.equal(feeUpdate.status, 200);
    const updatedAccount = await fetch(`${baseUrl}/api/student/me`, { headers: studentHeaders });
    const updatedData = await updatedAccount.json();
    assert.equal(updatedData.student.monthlyFee, 2500);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
