const express = require('express');
const { getAnalytics } = require('../controllers/analyticsController');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

const router = express.Router();

router.get('/', auth, role(['HR', 'Admin']), getAnalytics);

module.exports = router;