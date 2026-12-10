import User from "../models/User.js";
import Food from "../models/Food.js";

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

  if ((await Food.countDocuments()) === 0) {
    await Food.insertMany([
      {
        name: "Margherita Pizza",
        description: "Classic cheese pizza with fresh basil.",
        price: 239,
        mrp: 299,
        badge: "20% OFF",
        emoji: "🍕",
        rating: 4.6,
        reviews: "1.2k",
        category: "Pizza",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80",
      },
      {
        name: "Cheese Burger",
        description: "Juicy burger with melted cheese.",
        price: 169,
        mrp: 199,
        badge: "15% OFF",
        emoji: "🍔",
        rating: 4.5,
        reviews: "980",
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
      },
      {
        name: "French Fries",
        description: "Crispy golden fries.",
        price: 99,
        emoji: "🍟",
        rating: 4.4,
        reviews: "720",
        category: "Snacks",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80",
      },
      {
        name: "Pasta Alfredo",
        description: "Creamy white sauce pasta.",
        price: 249,
        emoji: "🍝",
        rating: 4.6,
        reviews: "850",
        category: "Pasta",
        image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=400&q=80",
      },
      {
        name: "Cold Coffee",
        description: "Chilled & refreshing coffee.",
        price: 99,
        emoji: "🥤",
        rating: 4.5,
        reviews: "671",
        category: "Beverages",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=400&q=80",
      },
    ]);
  }
};
