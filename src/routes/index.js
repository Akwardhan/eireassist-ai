const express = require('express');
const router = express.Router();
const leadRoutes = require('./leads');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

router.use('/lead', leadRoutes);

module.exports = router;
