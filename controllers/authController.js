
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
    
import bcrypt from "bcryptjs";
import { User, sequelize } from "../models/userModel.js";
import { Log } from "../models/logModel.js";
import { logAdminActivity } from "./adminController.js";

// Set up associations
User.hasMany(Log, { foreignKey: 'user_id' });
Log.belongsTo(User, { foreignKey: 'user_id' });

await sequelize.sync();

export const loginPage = (req, res) => {
  if (req.session.userId) return res.redirect("/dashboard");
  res.redirect("/?modal=login");
};

export const registerPage = (req, res) => {
  if (req.session.userId) return res.redirect("/dashboard");
  res.redirect("/?modal=register");
};
export const forgotPasswordPage = (req, res) => res.render("forgotpassword", { title: "Forgot Password" });

export const dashboardPage = async (req, res) => {
  if (!req.session.userId) return res.redirect("/");
  
  const user = await User.findByPk(req.session.userId);
  if (!user) {
    req.session.destroy();
    return res.redirect("/");
  }

  if (user.role === 'librarian') {
    return res.redirect("/admin/dashboard");
  } else {
    return res.redirect("/student/dashboard");
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password, purpose } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      req.flash("error_msg", "User not found");
      return res.status(400).json({ success: false, message: "User not found" });
    }
    
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      req.flash("error_msg", "Incorrect password");
      return res.status(400).json({ success: false, message: "Incorrect password" });
    }
    
    req.session.userId = user.id;
    req.session.userRole = user.role;
    req.session.userName = user.name;
    
    // For students, create a log entry
    if (user.role === 'student') {
      await Log.create({
        user_id: user.id,
        purpose: purpose || 'Study'
      });
    }
    
    // For admins/librarians, log the login activity
    if (user.role === 'librarian' || user.role === 'admin') {
      await logAdminActivity(
        user, 
        'login', 
        `Admin logged into the system`, 
        null,
        'success',
        req
      );
    }
    
    req.flash("success_msg", `Welcome, ${user.name}!`);
    return res.json({ success: true, redirect: "/dashboard" });
    
  } catch (error) {
    // Login error (logs removed)
    req.flash("error_msg", "An error occurred during login");
    return res.status(500).json({ success: false, message: "An error occurred during login" });
  }
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      req.flash("error_msg", "User with this email already exists");
      return res.status(400).json({ success: false, message: "User with this email already exists" });
    }
    
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      name, 
      email, 
      password: hashed, 
      role: 'student' // Force student role for registration
    });
    
    req.flash("success_msg", "Registration successful!");
    return res.json({ success: true, message: "Registration successful! Please login." });
    
  } catch (error) {
    // Registration error (logs removed)
    req.flash("error_msg", "An error occurred during registration");
    return res.status(500).json({ success: false, message: "An error occurred during registration" });
  }
};

export const logoutUser = async (req, res) => {
  try {
    // Store session data before destroying it
    const userId = req.session?.userId;
    const userRole = req.session?.userRole;
    
    // Get user data for admin activity logging
    let user = null;
    if (userId) {
      user = await User.findByPk(userId);
    }
    
    if (userId && userRole === 'student') {
      // Update the latest log entry with time_out
      const latestLog = await Log.findOne({
        where: { user_id: userId, time_out: null },
        order: [['time_in', 'DESC']]
      });
      
      if (latestLog) {
        await latestLog.update({ time_out: new Date() });
      }
    }
    
    // For admins/librarians, log the logout activity
    if (user && (userRole === 'librarian' || userRole === 'admin')) {
      await logAdminActivity(
        user, 
        'logout', 
        `Admin logged out of the system`, 
        null,
        'success',
        req
      );
    }
    
    // Set flash message before destroying session
    if (req.session) {
      req.flash("success_msg", "You have been logged out successfully");
    }
    
    // Destroy session safely
    if (req.session && req.session.destroy) {
      req.session.destroy((err) => {
        if (err) {
          // Session destroy error (logs removed)
        }
        res.redirect("/");
      });
    } else {
      res.redirect("/");
    }
  } catch (error) {
    // Logout error (logs removed)
    // Safe fallback - just redirect without flash message
    if (req.session && req.session.destroy) {
      req.session.destroy((err) => {
        if (err) {
          // Session destroy error (logs removed)
        }
        res.redirect("/");
      });
    } else {
      res.redirect("/");
    }
  }
};
