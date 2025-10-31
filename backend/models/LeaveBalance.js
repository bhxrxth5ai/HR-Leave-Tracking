const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  leaveType: {
    type: String,
    required: true,
    enum: ['Sick', 'Casual', 'Annual', 'Personal']
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  used: {
    type: Number,
    default: 0,
    min: 0
  },
  remaining: {
    type: Number,
    default: function() {
      return this.total - this.used;
    }
  }
}, {
  timestamps: true
});

// Update remaining balance before saving
leaveBalanceSchema.pre('save', function(next) {
  this.remaining = this.total - this.used;
  next();
});

// Compound index to ensure one record per employee per leave type
leaveBalanceSchema.index({ employeeId: 1, leaveType: 1 }, { unique: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);