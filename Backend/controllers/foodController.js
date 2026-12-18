import jwt from "jsonwebtoken";
import Food from "../models/Food.js";
import FoodReview from "../models/FoodReview.js";
import User from "../models/User.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

const JWT_SECRET = process.env.JWT_SECRET || "unt_food_delivery_super_secret_key_2026";

const cleanupFiles = async (paths = []) => {
  for (const p of paths) {
    if (p) await deleteUploadedFile(p);
  }
};

const attachLiveRatings = async (items) => {
  if (!Array.isArray(items) || items.length === 0) return items;
  const ids = items.map((i) => i._id);
  const stats = await FoodReview.aggregate([
    { $match: { food: { $in: ids }, isPublished: true } },
    { $group: { _id: "$food", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const map = new Map(
    stats.map((s) => [
      String(s._id),
      { rating: Math.round(Number(s.avg || 0) * 10) / 10, count: String(s.count || 0) },
    ])
  );
  return items.map((item) => {
    const obj = typeof item.toObject === "function" ? item.toObject() : { ...item };
    const st = map.get(String(obj._id));
    obj.rating = st ? st.rating : 0;
    obj.reviews = st ? st.count : "0";
    return obj;
  });
};

export const getFoods = async (req, res) => {
  try {
    const filter = {};
    if (req.query.restaurant) filter.restaurant = req.query.restaurant;
    const rawItems = await Food.find(filter)
      .populate("restaurant", "restaurantName city address category pinCode")
      .sort({ createdAt: -1 });
    const items = await attachLiveRatings(rawItems);
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFoodById = async (req, res) => {
  try {
    const rawItem = await Food.findById(req.params.id).populate(
      "restaurant",
      "restaurantName city address category pinCode"
    );
    if (!rawItem) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    const [item] = await attachLiveRatings([rawItem]);
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFood = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const category = req.body.category?.trim() || "General";
    const price = Number(req.body.price);
    const discount = req.body.discount !== undefined && req.body.discount !== "" ? Number(req.body.discount) : 0;
    const stock = req.body.stock !== undefined && req.body.stock !== "" ? Number(req.body.stock) : 0;
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";
    const isVeg = req.body.isVeg === undefined ? true : req.body.isVeg === true || req.body.isVeg === "true";
    let restaurantId = req.body.restaurant || null;
    if (!restaurantId && req.cookies?.unt_token) {
      try {
        const decoded = jwt.verify(req.cookies.unt_token, JWT_SECRET);
        const u = await User.findById(decoded.id).select("restaurant");
        if (u?.restaurant) restaurantId = u.restaurant;
      } catch {
        /* ignore */
      }
    }

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Food name must be at least 2 characters" });
    }

    if (!Number.isFinite(price) || price <= 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Price must be greater than 0" });
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Discount must be between 0 and 100" });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Stock must be a non-negative whole number" });
    }

    const existing = await Food.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A food with this name already exists" });
    }

    const item = await Food.create({
      name,
      description,
      category,
      restaurant: restaurantId,
      price,
      discount,
      stock,
      images: uploaded,
      image: uploaded[0] || "",
      status,
      isAvailable: status === "Active",
      featured,
      isVeg,
    });

    res.status(201).json({ success: true, message: "Food created", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFood = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const existingItem = await Food.findById(req.params.id);
    if (!existingItem) {
      await cleanupFiles(uploaded);
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const category = req.body.category?.trim() || existingItem.category || "General";
    const price = Number(req.body.price);
    const discount = req.body.discount !== undefined && req.body.discount !== "" ? Number(req.body.discount) : 0;
    const stock = req.body.stock !== undefined && req.body.stock !== "" ? Number(req.body.stock) : 0;
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";
    const isVeg = req.body.isVeg === undefined ? existingItem.isVeg : req.body.isVeg === true || req.body.isVeg === "true";

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Food name must be at least 2 characters" });
    }

    if (!Number.isFinite(price) || price <= 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Price must be greater than 0" });
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Discount must be between 0 and 100" });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Stock must be a non-negative whole number" });
    }

    const duplicate = await Food.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A food with this name already exists" });
    }

    let keptImages = Array.isArray(existingItem.images) ? [...existingItem.images] : [];
    if (keptImages.length === 0 && existingItem.image) keptImages = [existingItem.image];

    if (req.body.existingImages !== undefined) {
      try {
        const parsed = JSON.parse(req.body.existingImages);
        if (Array.isArray(parsed)) {
          const removed = keptImages.filter((img) => !parsed.includes(img));
          await cleanupFiles(removed);
          keptImages = parsed;
        }
      } catch {
        /* keep existing */
      }
    }

    const images = [...keptImages, ...uploaded];
    const image = images[0] || "";

    const item = await Food.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        category,
        price,
        discount,
        stock,
        image,
        images,
        status,
        isAvailable: status === "Active",
        featured,
        isVeg,
      },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Food updated", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleFoodStatus = async (req, res) => {
  try {
    const item = await Food.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    const nextStatus = req.body?.status || (item.status === "Active" ? "Inactive" : "Active");
    item.status = nextStatus;
    item.isAvailable = nextStatus === "Active";
    await item.save();
    res.json({ success: true, message: "Status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleFoodFeatured = async (req, res) => {
  try {
    const item = await Food.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    item.featured = !item.featured;
    await item.save();
    res.json({ success: true, message: "Featured status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleFoodSponsored = async (req, res) => {
  try {
    const item = await Food.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    item.sponsored =
      typeof req.body?.sponsored === "boolean" ? req.body.sponsored : !item.sponsored;
    await item.save();
    res.json({ success: true, message: "Sponsored status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFood = async (req, res) => {
  try {
    const item = await Food.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    const toDelete = Array.isArray(item.images) ? [...item.images] : [];
    if (item.image && !toDelete.includes(item.image)) toDelete.push(item.image);
    await cleanupFiles(toDelete);

    res.json({ success: true, message: "Food deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
