import User from "../models/User.js";

export const seedInitialData = async () => {
  const adminExists = await User.findOne({ role: "admin" });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      username: "admin",
      email: "admin@untfooddelivery.com",
      password: process.env.ADMIN_SEED_PASSWORD || "12345",
      role: "admin",
      phone: "+91 98765 43210",
    });
    console.log("Seeded default admin user (username: Admin, email: admin@untfooddelivery.com)");
  }
};
