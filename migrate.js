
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
    
import { Sequelize } from "sequelize";
import { sequelize } from "./models/db.js";
import { User } from "./models/userModel.js";
import { Log } from "./models/logModel.js";
import { Locker } from "./models/lockerModel.js";
import { AdminLog } from "./models/Adminactivitylog.js";
import inquirer from "inquirer";
import bcrypt from "bcryptjs";

// Server-level connection (no database selected)
const rootSequelize = new Sequelize(
  `mysql://root:@localhost:3306/`
);

const { createDb } = await inquirer.prompt([
  {
    type: "confirm",
    name: "createDb",
    message: `Database 'library_logbook' may not exist. Create it?`,
    default: true,
  },
]);

if (createDb) {
  await rootSequelize.query(`CREATE DATABASE IF NOT EXISTS \`library_logbook\`;`);
    // Database created (if it did not exist)
}

try {
  await sequelize.authenticate();
    // Connected to MySQL database!
  
  // Set up associations
  User.hasMany(Log, { foreignKey: 'user_id' });
  Log.belongsTo(User, { foreignKey: 'user_id' });
  
  User.hasOne(Locker, { foreignKey: 'assigned_user_id' });
  Locker.belongsTo(User, { foreignKey: 'assigned_user_id' });
  
  User.hasMany(AdminLog, { foreignKey: 'admin_id' });
  AdminLog.belongsTo(User, { foreignKey: 'admin_id' });
  
  await sequelize.sync({ force: true }); // Drops and recreates tables
    // Tables created for all models!

  // Create default librarian account
  const hashedPassword = await bcrypt.hash(
    "admin123", 
    10
  );
  await User.create({
    name: "Library Admin",
    email: "admin@library.com",
    password: hashedPassword,
    role: "librarian"
  });
    // Default librarian account created

  // Create some initial lockers
  const lockers = [];
  for (let i = 1; i <= 20; i++) {
    lockers.push({
      locker_number: `L${i.toString().padStart(3, '0')}`,
      status: 'available'
    });
  }
  await Locker.bulkCreate(lockers);
    // Created 20 initial lockers (L001-L020)

} catch (err) {
    // Migration failed (logs removed)
} finally {
  process.exit();
}

