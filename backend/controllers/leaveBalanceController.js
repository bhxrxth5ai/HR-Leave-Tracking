const LeaveBalance = require('../models/LeaveBalance');
const User = require('../models/User');

// Get leave balances for current user or all users (HR)
const getLeaveBalances = async (req, res) => {
  try {
    const query = req.user.role === 'HR' && req.query.employeeId 
      ? { employeeId: req.query.employeeId }
      : { employeeId: req.user._id };

    let balances = await LeaveBalance.find(query).populate('employeeId', 'name email');
    
    // If no balances found for user, initialize them
    if (balances.length === 0 && !req.query.employeeId) {
      await initializeLeaveBalances(req.user._id);
      balances = await LeaveBalance.find(query).populate('employeeId', 'name email');
    }
    
    res.json(balances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Initialize leave balances for new employee
const initializeLeaveBalances = async (employeeId) => {
  const defaultBalances = [
    { leaveType: 'Annual', total: 21 },
    { leaveType: 'Sick', total: 10 },
    { leaveType: 'Casual', total: 7 },
    { leaveType: 'Personal', total: 5 }
  ];

  for (const balance of defaultBalances) {
    await LeaveBalance.create({
      employeeId,
      ...balance
    });
  }
};

// Update leave balance (HR only)
const updateLeaveBalance = async (req, res) => {
  try {
    const { id } = req.params;
    const { total } = req.body;

    const balance = await LeaveBalance.findByIdAndUpdate(
      id,
      { total },
      { new: true }
    ).populate('employeeId', 'name email');

    if (!balance) {
      return res.status(404).json({ message: 'Leave balance not found' });
    }

    res.json(balance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update used leave days (called when leave is approved/rejected)
const updateUsedLeave = async (employeeId, leaveType, days, operation = 'add') => {
  const balance = await LeaveBalance.findOne({ employeeId, leaveType });
  if (balance) {
    balance.used = operation === 'add' ? balance.used + days : Math.max(0, balance.used - days);
    await balance.save();
  }
};

module.exports = {
  getLeaveBalances,
  initializeLeaveBalances,
  updateLeaveBalance,
  updateUsedLeave
};