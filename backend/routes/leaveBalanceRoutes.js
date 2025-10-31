const express = require('express');
const { getLeaveBalances, updateLeaveBalance } = require('../controllers/leaveBalanceController');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

const router = express.Router();

router.get('/', auth, getLeaveBalances);
router.put('/:id', auth, role(['HR']), updateLeaveBalance);

module.exports = router;