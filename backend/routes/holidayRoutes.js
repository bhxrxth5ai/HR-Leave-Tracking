const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const holidaysPath = path.join(__dirname, '../data/holidays.json');
    const holidays = JSON.parse(fs.readFileSync(holidaysPath, 'utf8'));
    res.json(holidays);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load holidays' });
  }
});

module.exports = router;