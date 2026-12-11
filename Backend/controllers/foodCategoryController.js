import FoodCategory from "../models/FoodCategory.js";
import Restaurant from "../models/Restaurant.js";
import Food from "../models/Food.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

const cleanupFiles = async (paths = []) => {
  for (const p of paths) {
    if (p) await deleteUploadedFile(p);
  }
};

export const getFoodCategories = async (req, res) => {
  try {
    const city = (req.query.city || "").trim();
    if (city) {
      const cityRegex = new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      const restaurants = await Restaurant.find({ status: "Approved", city: cityRegex }).select("_id");
      const restIds = restaurants.map((r) => r._id);
      if (restIds.length === 0) {
        return res.json({ success: true, count: 0, data: [] });
      }
      const foods = await Food.find({ status: "Active", restaurant: { $in: restIds } }).select("category");
      const countMap = new Map();
      for (const f of foods) {
        const key = (f.category || "").trim().toLowerCase();
        if (key) countMap.set(key, (countMap.get(key) || 0) + 1);
      }
      if (countMap.size === 0) {
        return res.json({ success: true, count: 0, data: [] });
      }
      const allCats = await FoodCategory.find({ status: "Active" }).sort({ createdAt: -1 });
      const matched = allCats
        .filter((c) => countMap.has((c.name || "").trim().toLowerCase()))
        .map((c) => ({
          ...c.toObject(),
          productCount: countMap.get((c.name || "").trim().toLowerCase()) || 0,
        }));
      return res.json({ success: true, count: matched.length, data: matched });
    }

    const [items, activeFoods] = await Promise.all([
      FoodCategory.find().sort({ createdAt: -1 }),
      Food.find({ status: "Active" }).select("category"),
    ]);
    const countMap = new Map();
    for (const f of activeFoods) {
      const key = (f.category || "").trim().toLowerCase();
      if (key) countMap.set(key, (countMap.get(key) || 0) + 1);
    }
    const enriched = items.map((c) => ({
      ...c.toObject(),
      productCount: countMap.get((c.name || "").trim().toLowerCase()) || 0,
    }));
    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFoodCategoryById = async (req, res) => {
  try {
    const item = await FoodCategory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFoodCategory = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }

    const existing = await FoodCategory.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A category with this name already exists" });
    }

    const item = await FoodCategory.create({
      name,
      description,
      images: uploaded,
      image: uploaded[0] || "",
      featured,
      status,
    });
    res.status(201).json({ success: true, message: "Category created", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFoodCategory = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const existingItem = await FoodCategory.findById(req.params.id);
    if (!existingItem) {
      await cleanupFiles(uploaded);
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }

    const duplicate = await FoodCategory.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A category with this name already exists" });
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

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const item = await FoodCategory.findByIdAndUpdate(
      req.params.id,
      { name, slug, description, image, images, featured, status },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Category updated", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleFoodCategoryStatus = async (req, res) => {
  try {
    const item = await FoodCategory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    item.status = req.body?.status || (item.status === "Active" ? "Inactive" : "Active");
    await item.save();
    res.json({ success: true, message: "Status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleFoodCategoryFeatured = async (req, res) => {
  try {
    const item = await FoodCategory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    item.featured = !item.featured;
    await item.save();
    res.json({ success: true, message: "Featured updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFoodCategory = async (req, res) => {
  try {
    const item = await FoodCategory.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const allImages = new Set([...(item.images || []), ...(item.image ? [item.image] : [])]);
    await cleanupFiles([...allImages]);
    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
