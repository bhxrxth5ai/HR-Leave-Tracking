const Leave = require('../models/Leave');

const getAnalytics = async (req, res) => {
  try {
    const leaves = await Leave.find({});
    
    const total = leaves.length;
    
    // By Type
    const byType = leaves.reduce((acc, leave) => {
      acc[leave.leaveType] = (acc[leave.leaveType] || 0) + 1;
      return acc;
    }, {});
    
    // By Status
    const byStatus = leaves.reduce((acc, leave) => {
      acc[leave.status] = (acc[leave.status] || 0) + 1;
      return acc;
    }, {});
    
    // Monthly data
    const monthly = leaves.reduce((acc, leave) => {
      const date = new Date(leave.createdAt || leave.startDate);
      const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const existing = acc.find(item => item.month === monthYear);
      if (existing) {
        existing.count++;
      } else {
        acc.push({ month: monthYear, count: 1 });
      }
      return acc;
    }, []);
    
    res.json({ total, byType, byStatus, monthly });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnalytics };