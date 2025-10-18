/*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */

import { User } from "../models/userModel.js";
import { Log } from "../models/logModel.js";
import { Locker } from "../models/lockerModel.js";
import { AdminLog } from "../models/Adminactivitylog.js";
import { Op } from "sequelize";

// Set up associations
User.hasMany(Log, { foreignKey: 'user_id' });
Log.belongsTo(User, { foreignKey: 'user_id' });
User.hasOne(Locker, { foreignKey: 'assigned_user_id' });
Locker.belongsTo(User, { foreignKey: 'assigned_user_id' });
User.hasMany(AdminLog, { foreignKey: 'admin_id' });
AdminLog.belongsTo(User, { foreignKey: 'admin_id' });

// Middleware to check if user is librarian
export const requireLibrarian = async (req, res, next) => {
  if (!req.session.userId) return res.redirect("/login");
  
  const user = await User.findByPk(req.session.userId);
  if (!user || user.role !== 'librarian') {
    req.flash("error_msg", "Access denied. Librarians only.");
    return res.redirect("/dashboard");
  }
  
  req.user = user;
  next();
};

// Helper function to log admin activities
export const logAdminActivity = async (adminUser, actionType, description, targetUser = null, status = 'success', req = null) => {
  try {
    const ipAddress = req ? (req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 'unknown') : 'system';
    const userAgent = req ? req.get('User-Agent') : 'system';
    
    await AdminLog.create({
      admin_id: adminUser.id,
      admin_name: adminUser.name,
      admin_email: adminUser.email,
      action_type: actionType,
      description: description,
      target_user: targetUser,
      ip_address: ipAddress,
      user_agent: userAgent,
      status: status
    });
    
    // Admin activity logged (logging output removed)
  } catch (error) {
    // Error logging admin activity (logs removed)
  }
};

export const adminDashboard = async (req, res) => {
  try {
    // Get all logs with user information
    const logs = await Log.findAll({
      include: [{
        model: User,
        attributes: ['name', 'email']
      }],
      order: [['time_in', 'DESC']],
      limit: 100
    });

    // Get locker statistics
    const totalLockers = await Locker.count();
    const assignedLockers = await Locker.count({ where: { status: 'assigned' } });
    const availableLockers = totalLockers - assignedLockers;

    // Get active users (logged in but not logged out)
    const activeUsers = await Log.count({
      where: { time_out: null }
    });

    res.render("admin_dashboard", {
      title: "Librarian Dashboard",
      logs: logs,
      stats: {
        activeUsers,
        totalLockers,
        assignedLockers,
        availableLockers
      },
      user: req.user
    });
  } catch (error) {
    // Admin dashboard error (logs removed)
    req.flash("error_msg", "Error loading dashboard");
    res.redirect("/");
  }
};

export const adminLogs = async (req, res) => {
  try {
    const logs = await Log.findAll({
      include: [{
        model: User,
        attributes: ['name', 'email']
      }],
      order: [['time_in', 'DESC']]
    });

    res.render("admin_logs", {
      title: "Student Log History",
      logs: logs,
      user: req.user
    });
  } catch (error) {
    // Admin logs error (logs removed)
    req.flash("error_msg", "Error loading logs");
    res.redirect("/admin/dashboard");
  }
};

export const adminLockers = async (req, res) => {
  try {
    const lockers = await Locker.findAll({
      include: [{
        model: User,
        attributes: ['name', 'email'],
        required: false
      }],
      order: [['locker_number', 'ASC']]
    });

    const students = await User.findAll({
      where: { role: 'student' },
      attributes: ['id', 'name', 'email']
    });

    res.render("admin_lockers", {
      title: "Locker Management",
      lockers: lockers,
      students: students,
      user: req.user
    });
  } catch (error) {
    // Admin lockers error (logs removed)
    req.flash("error_msg", "Error loading lockers");
    res.redirect("/admin/dashboard");
  }
};

export const assignLocker = async (req, res) => {
  try {
    const { student_id, locker_id } = req.body;

    // Check if student already has a locker
    const existingLocker = await Locker.findOne({
      where: { assigned_user_id: student_id, status: 'assigned' }
    });

    if (existingLocker) {
      req.flash("error_msg", "Student already has a locker assigned");
      return res.redirect("/admin/lockers");
    }

    // Check if locker is available
    const locker = await Locker.findByPk(locker_id);
    if (!locker || locker.status !== 'available') {
      req.flash("error_msg", "Locker is not available");
      return res.redirect("/admin/lockers");
    }

    // Get student info for logging
    const student = await User.findByPk(student_id);
    
    // Assign locker
    await locker.update({
      status: 'assigned',
      assigned_user_id: student_id,
      assigned_at: new Date()
    });

    // Log admin activity
    await logAdminActivity(
      req.user, 
      'locker_management', 
      `Assigned locker #${locker.locker_number} to student`, 
      student ? `${student.name} (${student.email})` : `User ID: ${student_id}`,
      'success',
      req
    );

    req.flash("success_msg", "Locker assigned successfully");
    res.redirect("/admin/lockers");
  } catch (error) {
    // Assign locker error (logs removed)
    
    // Log failed admin activity
    await logAdminActivity(
      req.user, 
      'locker_management', 
      `Failed to assign locker - ${error.message}`, 
      null,
      'failed',
      req
    );
    
    req.flash("error_msg", "Error assigning locker");
    res.redirect("/admin/lockers");
  }
};

export const unassignLocker = async (req, res) => {
  try {
    const { locker_id } = req.params;

    const locker = await Locker.findByPk(locker_id);
    if (!locker) {
      req.flash("error_msg", "Locker not found");
      return res.redirect("/admin/lockers");
    }

    // Log admin activity
    await logAdminActivity(
      req.user, 
      'locker_management', 
      `Unassigned locker #${locker.locker_number}`, 
      locker.assigned_user_id ? `User ID: ${locker.assigned_user_id}` : null,
      'success',
      req
    );

    await locker.update({
      status: 'available',
      assigned_user_id: null,
      assigned_at: null
    });

    req.flash("success_msg", "Locker unassigned successfully");
    res.redirect("/admin/lockers");
  } catch (error) {
    // Unassign locker error (logs removed)
    req.flash("error_msg", "Error unassigning locker");
    res.redirect("/admin/lockers");
  }
};

export const adminActivityLogs = async (req, res) => {
  try {
    // Get all admin activity logs
    const adminActivityLogs = await AdminLog.findAll({
      order: [['createdAt', 'DESC']],
      limit: 500
    });

    // Get today's statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Count today's logins
    const todayLogins = await AdminLog.count({
      where: {
        action_type: 'login',
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        }
      }
    });

    // Count user management actions
    const userManagementActions = await AdminLog.count({
      where: {
        action_type: 'user_management'
      }
    });

    // Count locker management actions
    const lockerActions = await AdminLog.count({
      where: {
        action_type: 'locker_management'
      }
    });

    // Count system settings changes
    const systemActions = await AdminLog.count({
      where: {
        action_type: 'system_settings'
      }
    });

    res.render("admin_activity_logs", {
      title: "Admin Activity Logs",
      adminActivityLogs: adminActivityLogs,
      todayLogins: todayLogins,
      userManagementActions: userManagementActions,
      lockerActions: lockerActions,
      systemActions: systemActions,
      user: req.user
    });
  } catch (error) {
    // Admin activity logs error (logs removed)
    req.flash("error_msg", "Error loading admin activity logs");
    res.redirect("/admin/dashboard");
  }
};