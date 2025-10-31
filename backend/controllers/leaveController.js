// backend/controllers/leaveController.js
const Leave = require("../models/Leave");
const User = require("../models/User");
const { updateUsedLeave } = require('./leaveBalanceController');
const LeaveBalance = require('../models/LeaveBalance');
const { sendEmail, getLeaveSubmittedTemplate, getLeaveStatusUpdateTemplate } = require('../utils/emailService');
const { Parser } = require('json2csv');
const path = require('path');
const fs = require('fs');

exports.createLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    // Validate required fields
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
      return res
        .status(400)
        .json({ message: "End date must be after start date" });
    }

    // Calculate leave days
    const leaveDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Check for overlapping leave requests
    const overlappingLeave = await Leave.findOne({
      employeeId: req.user._id,
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });
    
    if (overlappingLeave) {
      return res.status(400).json({ 
        message: 'You already have a leave request for overlapping dates' 
      });
    }

    // Check for holidays in date range
    try {
      const holidaysPath = path.join(__dirname, '../data/holidays.json');
      const holidays = JSON.parse(fs.readFileSync(holidaysPath, 'utf8'));
      const holidayDates = holidays.map(h => h.date);
      
      const current = new Date(start);
      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        if (holidayDates.includes(dateStr)) {
          const holiday = holidays.find(h => h.date === dateStr);
          return res.status(400).json({ 
            message: `Cannot apply for leave on ${holiday.name} (${dateStr})` 
          });
        }
        current.setDate(current.getDate() + 1);
      }
    } catch (error) {
      console.error('Holiday validation failed:', error.message);
    }

    // Check leave balance for paid leave types
    if (['Annual', 'Sick', 'Casual', 'Personal'].includes(leaveType)) {
      const balance = await LeaveBalance.findOne({ 
        employeeId: req.user._id, 
        leaveType 
      });
      
      if (!balance || balance.remaining < leaveDays) {
        return res.status(400).json({ 
          message: `Insufficient ${leaveType.toLowerCase()} leave balance. Available: ${balance?.remaining || 0} days` 
        });
      }
    }

    const leave = new Leave({
      employeeId: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
      status: "Pending",
    });

    await leave.save();
    const populatedLeave = await Leave.findById(leave._id).populate(
      "employeeId",
      "name email department"
    );

    // Send email notifications
    try {
      const employee = populatedLeave.employeeId;
      const emailTemplate = getLeaveSubmittedTemplate(populatedLeave, employee);
      
      // Send to employee
      await sendEmail(
        employee.email,
        'Leave Request Submitted - Pending Approval',
        emailTemplate
      );
      
      // Send to HR users
      const hrUsers = await User.find({ role: 'HR' });
      for (const hrUser of hrUsers) {
        await sendEmail(
          hrUser.email,
          `New Leave Request from ${employee.name}`,
          emailTemplate
        );
      }
    } catch (emailError) {
      console.error('Email notification failed:', emailError.message);
    }

    res.status(201).json(populatedLeave);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    // Admin/HR: all leaves, Employee: only own leaves
    const filter =
      req.user.role === "Employee" ? { employeeId: req.user._id } : {};
    const leaves = await Leave.find(filter)
      .populate("employeeId", "name email department")
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const { status } = req.body;
    const leave = await Leave.findById(req.params.id);
    
    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    const oldStatus = leave.status;
    const updatedLeave = await Leave.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("employeeId", "name email department");

    // Update leave balance when status changes
    if (status && status !== oldStatus) {
      const leaveDays = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      
      if (['Annual', 'Sick', 'Casual', 'Personal'].includes(leave.leaveType)) {
        if (status === 'Approved' && oldStatus !== 'Approved') {
          await updateUsedLeave(leave.employeeId, leave.leaveType, leaveDays, 'add');
        } else if (oldStatus === 'Approved' && status !== 'Approved') {
          await updateUsedLeave(leave.employeeId, leave.leaveType, leaveDays, 'subtract');
        }
      }

      // Send email notification for status change
      if (['Approved', 'Rejected'].includes(status)) {
        try {
          const employee = updatedLeave.employeeId;
          const emailTemplate = getLeaveStatusUpdateTemplate(updatedLeave, employee, status);
          
          await sendEmail(
            employee.email,
            `Leave Request ${status}`,
            emailTemplate
          );
        } catch (emailError) {
          console.error('Status update email notification failed:', emailError.message);
        }
      }
    }

    res.json(updatedLeave);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.editLeave = async (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;
    const leave = await Leave.findById(req.params.id);
    
    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }
    
    // Only allow editing own leaves for employees
    if (req.user.role === "Employee" && leave.employeeId.toString() !== req.user._id) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    // Only allow editing pending leaves
    if (leave.status !== "Pending") {
      return res.status(400).json({ message: "Can only edit pending leave requests" });
    }
    
    // Validate dates if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start > end) {
        return res.status(400).json({ message: "End date must be after start date" });
      }
    }
    
    // Update leave and reset status to pending for HR approval
    const updatedLeave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        ...(reason && { reason }),
        status: "Pending" // Reset to pending for re-approval
      },
      { new: true }
    ).populate("employeeId", "name email department");
    
    res.json(updatedLeave);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    // If approved leave is being deleted, restore balance
    if (leave.status === 'Approved' && ['Annual', 'Sick', 'Casual', 'Personal'].includes(leave.leaveType)) {
      const leaveDays = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      await updateUsedLeave(leave.employeeId, leave.leaveType, leaveDays, 'subtract');
    }

    await Leave.findByIdAndDelete(req.params.id);
    res.json({ message: "Leave deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.exportLeaves = async (req, res) => {
  try {
    const { status, leaveType } = req.query;
    let filter = {};
    
    if (status && status !== 'All') filter.status = status;
    if (leaveType && leaveType !== 'All') filter.leaveType = leaveType;
    
    const leaves = await Leave.find(filter)
      .populate('employeeId', 'name')
      .sort({ createdAt: -1 });
    
    const csvData = leaves.map(leave => ({
      Employee: leave.employeeId?.name || 'Unknown',
      Type: leave.leaveType,
      From: new Date(leave.startDate).toLocaleDateString(),
      To: new Date(leave.endDate).toLocaleDateString(),
      Days: Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1,
      Status: leave.status,
      Reason: leave.reason,
      Created: new Date(leave.createdAt).toLocaleDateString()
    }));
    
    const parser = new Parser();
    const csv = parser.parse(csvData);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leaves.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
};
