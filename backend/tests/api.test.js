const request = require('supertest');
const createApp = require('../src/app');
const { startMemoryMongo, stopMemoryMongo, clearCollections } = require('./setup/memoryMongo');

jest.setTimeout(60000);

const app = createApp();

beforeAll(startMemoryMongo);
afterAll(stopMemoryMongo);
afterEach(clearCollections);

async function createLeaveRequestForm() {
  const res = await request(app)
    .post('/api/forms')
    .send({
      name: 'Leave Request',
      fields: [
        { key: 'employeeName', type: 'text', label: 'Employee name', required: true },
        { key: 'days', type: 'number', label: 'Days off', required: true, min: 1 },
        {
          key: 'leaveType',
          type: 'dropdown',
          label: 'Leave type',
          required: true,
          options: [{ label: 'Sick', value: 'sick' }, { label: 'Vacation', value: 'vacation' }],
        },
      ],
    });
  return res.body;
}

describe('form schema CRUD', () => {
  test('creates, lists, and fetches a form', async () => {
    const form = await createLeaveRequestForm();
    expect(form._id).toBeDefined();

    const list = await request(app).get('/api/forms');
    expect(list.body).toHaveLength(1);

    const fetched = await request(app).get(`/api/forms/${form._id}`);
    expect(fetched.body.name).toBe('Leave Request');
  });

  test('rejects a dropdown field with no options', async () => {
    const res = await request(app)
      .post('/api/forms')
      .send({ name: 'Bad form', fields: [{ key: 'x', type: 'dropdown', label: 'X', options: [] }] });
    expect(res.status).toBe(400);
  });
});

describe('dynamic submission CRUD + workflow', () => {
  test('add -> view -> update -> submit -> approve, driven entirely by the saved schema', async () => {
    const form = await createLeaveRequestForm();
    const base = `/api/forms/${form._id}/submissions`;

    // Add (allowed to be a partial Draft)
    const created = await request(app).post(base).send({ data: { employeeName: 'Ada' } });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('Draft');
    const id = created.body._id;

    // View
    const fetched = await request(app).get(`${base}/${id}`);
    expect(fetched.body.data.employeeName).toBe('Ada');

    // Update while still a Draft
    await request(app).put(`${base}/${id}`).send({ data: { employeeName: 'Ada', days: 3, leaveType: 'vacation' } });

    // Submitting with an invalid value is rejected
    const badSubmit = await request(app).patch(`${base}/${id}/status`).send({ status: 'Approved' });
    expect(badSubmit.status).toBe(409); // Draft -> Approved is not an allowed transition

    // Submit (now fully valid)
    const submitted = await request(app).patch(`${base}/${id}/status`).send({ status: 'Submitted' });
    expect(submitted.status).toBe(200);
    expect(submitted.body.status).toBe('Submitted');

    // Approve
    const approved = await request(app).patch(`${base}/${id}/status`).send({ status: 'Approved' });
    expect(approved.body.status).toBe('Approved');

    // Approved submissions are locked
    const lockedEdit = await request(app).put(`${base}/${id}`).send({ data: { employeeName: 'Ada', days: 9, leaveType: 'sick' } });
    expect(lockedEdit.status).toBe(409);

    // Delete
    const del = await request(app).delete(`${base}/${id}`);
    expect(del.status).toBe(204);
  });

  test('cannot submit while required fields are still missing', async () => {
    const form = await createLeaveRequestForm();
    const base = `/api/forms/${form._id}/submissions`;

    const created = await request(app).post(base).send({ data: { employeeName: 'Grace' } });
    const res = await request(app).patch(`${base}/${created.body._id}/status`).send({ status: 'Submitted' });

    expect(res.status).toBe(400);
    expect(res.body.errors.join(' ')).toMatch(/Days off/);
  });
});

describe('LLM schema generation endpoint', () => {
  test('falls back to the heuristic generator when Ollama is unreachable', async () => {
    const res = await request(app)
      .post('/api/generate-schema')
      .send({ description: 'A contact form with name, email and a priority dropdown' });

    expect(res.status).toBe(200);
    expect(res.body.generatedBy).toBe('fallback-heuristic');
    expect(res.body.schema.fields.map((f) => f.key)).toEqual(expect.arrayContaining(['fullName', 'email', 'priority']));
  });
});
