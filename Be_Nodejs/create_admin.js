const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createAdmin() {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/dangtin_db';
    await mongoose.connect(mongoURI);
    console.log("--- Bắt đầu khởi tạo Admin ---");

    const adminEmail = "admin@dangtin.com";
    const adminUsername = "admin";
    const adminPassword = "adminpassword123";

    const existingAdmin = await User.findOne({ username: adminUsername });
    if (existingAdmin) {
      console.log("- Tài khoản admin đã tồn tại. Đang nâng cấp quyền...");
      existingAdmin.role = 'admin';
      existingAdmin.isVerified = true; // Admin mặc định là VIP
      await existingAdmin.save();
      console.log("- Đã nâng cấp 'admin' lên quyền tối cao thành công!");
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const newAdmin = new User({
        username: adminUsername,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isVerified: true,
        verificationStatus: 'verified'
      });
      await newAdmin.save();
      console.log("- Đã tạo mới tài khoản Admin thành công!");
      console.log(`> Username: ${adminUsername}`);
      console.log(`> Password: ${adminPassword}`);
    }

    console.log("--- Hoàn tất! Bây giờ bạn có thể đăng nhập bằng tài khoản này để vào trang Quản trị. ---");
    process.exit(0);
  } catch (err) {
    console.error("Lỗi:", err);
    process.exit(1);
  }
}

createAdmin();
