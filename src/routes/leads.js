const express = require('express');
const router = express.Router();
const { createLead } = require('../controllers/leadController');

router.post('/', (req, res, next) => {
  console.log('Lead API hit', req.body);
  next();
}, createLead);

module.exports = router;
