const User = require("../models/User");
const bcrypt = require("bcryptjs");

const demoUsers = [
  {
    name: "Admin User",
    email: "admin@college.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Student User",
    email: "student@college.com",
    password: "student123",
    role: "student",
  },
  {
    name: "Driver User",
    email: "driver@college.com",
    password: "driver123",
    role: "driver",
  },
];

const seedDemoUsers = async () => {
  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const hashed = await bcrypt.hash(u.password, 10);
      const user = new User({
        name: u.name,
        email: u.email,
        password: hashed,
        role: u.role,
      });
      await user.save();
      console.log(`Created demo user: ${u.email}`);
    }
  }
};

module.exports = seedDemoUsers;
