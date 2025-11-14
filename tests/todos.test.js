const request = require('supertest');
const { Pool } = require('pg');
const app = require('../server');

// Create a test database pool
const testPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'todo_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

describe('POST /todos', () => {
  beforeAll(async () => {
    // Initialize database schema
    await testPool.query(`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        text VARCHAR(500) NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });

  beforeEach(async () => {
    // Clean up todos table before each test
    await testPool.query('DELETE FROM todos');
  });

  afterAll(async () => {
    // Clean up and close connection
    await testPool.query('DELETE FROM todos');
    await testPool.end();
  });

  test('should create a new todo with valid text', async () => {
    const todoText = 'Test todo item';
    
    const response = await request(app)
      .post('/todos')
      .send({ text: todoText })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.text).toBe(todoText);
    expect(response.body.completed).toBe(false);
  });

  test('should return 400 if text is missing', async () => {
    const response = await request(app)
      .post('/todos')
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Text is required');
  });

  test('should return 400 if text is empty string', async () => {
    const response = await request(app)
      .post('/todos')
      .send({ text: '' })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  test('should return 400 if text is only whitespace', async () => {
    const response = await request(app)
      .post('/todos')
      .send({ text: '   ' })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  test('should trim whitespace from text', async () => {
    const response = await request(app)
      .post('/todos')
      .send({ text: '  Test todo  ' })
      .expect(201);

    expect(response.body.text).toBe('Test todo');
  });
});

