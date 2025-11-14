const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// GET /todos - List all todos
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, text, completed FROM todos ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// POST /todos - Create a todo
router.post('/', async (req, res, next) => {
  try {
    const { text } = req.body;

    // Input validation
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required and must be a non-empty string' });
    }

    if (text.length > 500) {
      return res.status(400).json({ error: 'Text must be 500 characters or less' });
    }

    const result = await pool.query(
      'INSERT INTO todos (text, completed) VALUES ($1, $2) RETURNING id, text, completed',
      [text.trim(), false]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT /todos/:id - Update a todo's completed status
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;

    // Input validation
    if (completed === undefined || typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed status is required and must be a boolean' });
    }

    const result = await pool.query(
      'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, text, completed',
      [completed, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

