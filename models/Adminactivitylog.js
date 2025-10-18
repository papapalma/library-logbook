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
  // Firebase doesn't require predefined models.
  // Use Firestore directly in controllers or create helper functions here.
  // Collection name: "adminactivitylog"

  import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";


export const AdminLog = sequelize.define("adminactivitylog", {

  admin_id: { type: DataTypes.INTEGER, allowNull: false },
  admin_name: { type: DataTypes.STRING, allowNull: false },
  admin_email: { type: DataTypes.STRING, allowNull: false },
  action_type: { type: DataTypes.ENUM('login', 'logout', 'user_management', 'locker_management', 'system_settings', 'data_export', 'report_generation'), 
    allowNull: false 
  },
  description: { type: DataTypes.TEXT, allowNull: false },
  target_user: { type: DataTypes.STRING, allowNull: true },
  ip_address: { type: DataTypes.STRING, allowNull: true },
  user_agent: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('success', 'failed', 'pending'), allowNull: false, defaultValue: 'success' }
});
export { sequelize };