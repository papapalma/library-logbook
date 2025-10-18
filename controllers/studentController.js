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

// Set up associations
User.hasMany(Log, { foreignKey: 'user_id' });
Log.belongsTo(User, { foreignKey: 'user_id' });
User.hasOne(Locker, { foreignKey: 'assigned_user_id' });
Locker.belongsTo(User, { foreignKey: 'assigned_user_id' });

// Middleware to check if user is student
export const requireStudent = async (req, res, next) => {
  if (!req.session.userId) return res.redirect("/login");
  
  const user = await User.findByPk(req.session.userId);
  if (!user || user.role !== 'student') {
    req.flash("error_msg", "Access denied. Students only.");
    return res.redirect("/dashboard");
  }
  
  req.user = user;
  next();
};

export const studentDashboard = async (req, res) => {
  try {
    // Get student's assigned locker
    const locker = await Locker.findOne({
      where: { assigned_user_id: req.session.userId, status: 'assigned' }
    });

    // Get student's current log entry (if logged in)
    const currentLog = await Log.findOne({
      where: { user_id: req.session.userId, time_out: null },
      order: [['time_in', 'DESC']]
    });

    // Get student's recent logs
    const recentLogs = await Log.findAll({
      where: { user_id: req.session.userId },
      order: [['time_in', 'DESC']],
      limit: 5
    });

    res.render("student_dashboard", {
      title: "Student Dashboard",
      locker: locker,
      currentLog: currentLog,
      recentLogs: recentLogs,
      user: req.user
    });
  } catch (error) {
    // Student dashboard error (logs removed)
    req.flash("error_msg", "Error loading dashboard");
    res.redirect("/");
  }
};

export const studentLocker = async (req, res) => {
  try {
    const locker = await Locker.findOne({
      where: { assigned_user_id: req.session.userId, status: 'assigned' }
    });

    const availableLockers = await Locker.findAll({
      where: { status: 'available' },
      order: [['locker_number', 'ASC']]
    });

    // Get current active log entry for this student (if any) so logout modal can show purpose/duration
    const currentLog = await Log.findOne({
      where: { user_id: req.session.userId, time_out: null },
      order: [['time_in', 'DESC']]
    });

    // Compute human-friendly session duration if currentLog exists
    let sessionDuration = null;
    if (currentLog && currentLog.time_in) {
      const start = new Date(currentLog.time_in);
      const now = new Date();
      const diffMs = Math.max(0, now - start);
      const diffMins = Math.floor(diffMs / 60000);
      const hours = Math.floor(diffMins / 60);
      const minutes = diffMins % 60;
      if (hours > 0) sessionDuration = `${hours}h ${minutes}m`;
      else sessionDuration = `${minutes}m`;
    }

    res.render("student_locker", {
      title: "My Locker",
      locker: locker,
      availableLockers: availableLockers,
      currentLog: currentLog,
      sessionDuration: sessionDuration,
      user: req.user
    });
  } catch (error) {
    // Student locker error (logs removed)
    req.flash("error_msg", "Error loading locker information");
    res.redirect("/student/dashboard");
  }
};