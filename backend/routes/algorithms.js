const express = require('express');
const { pool } = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();
// Returns a list of learned algorithm for the user.
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT algorithm_key FROM learned_algorithms WHERE user_id = $1 ORDER BY learned_at DESC',
      [req.user.userId]
    );
    res.json(result.rows.map(r => r.algorithm_key));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch learned algorithms' });
  }
});

// Marks an algorithm as learned.
router.post('/', requireAuth, async (req, res) => {
  const { algorithm_key } = req.body;
  if (!algorithm_key || typeof algorithm_key !== 'string') {
    return res.status(400).json({ error: 'algorithm_key is required' });
  }

  try {
    await pool.query(
      'INSERT INTO learned_algorithms (user_id, algorithm_key) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.userId, algorithm_key.trim()]
    );
    res.status(201).json({ message: 'Marked as learned' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to mark as learned' });
  }
});

// Removes an algorithm from the learned list.
router.delete('/:key', requireAuth, async (req, res) => {
  const key = req.params.key;
  try {
    await pool.query(
      'DELETE FROM learned_algorithms WHERE user_id = $1 AND algorithm_key = $2',
      [req.user.userId, key]
    );
    res.json({ message: 'Unmarked' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to unmark algorithm' });
  }
});

module.exports = router;
