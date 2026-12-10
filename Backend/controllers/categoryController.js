import Category from "../models/Category.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const subtitle = req.body.subtitle?.trim();
    const image = req.uploadedImagePath || req.body.image || null;
    const emoji = req.body.emoji || null;

    if (!name || name.length < 2) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }
    if (!subtitle || subtitle.length < 3) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Subtitle must be at least 3 characters" });
    }
    if (!image && !emoji) {
      return res.status(400).json({ success: false, message: "Category image is required" });
    }

    const existing = await Category.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(409).json({ success: false, message: "This category already exists" });
    }

    const category = await Category.create({ name, subtitle, image, emoji });
    res.status(201).json({ success: true, message: "Category added successfully", data: category });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const existingCategory = await Category.findById(req.params.id);
    if (!existingCategory) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const name = req.body.name?.trim();
    const subtitle = req.body.subtitle?.trim();

    if (!name || name.length < 2) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }
    if (!subtitle || subtitle.length < 3) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Subtitle must be at least 3 characters" });
    }

    const duplicate = await Category.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(409).json({ success: false, message: "This category already exists" });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    let image = existingCategory.image;
    if (req.uploadedImagePath) {
      if (existingCategory.image) await deleteUploadedFile(existingCategory.image);
      image = req.uploadedImagePath;
    } else if (req.body.removeImage === "true") {
      if (existingCategory.image) await deleteUploadedFile(existingCategory.image);
      image = null;
    }

    const emoji = req.body.emoji !== undefined ? (req.body.emoji || null) : existingCategory.emoji;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, subtitle, slug, image, emoji },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Category updated successfully", data: category });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    if (category.image) {
      await deleteUploadedFile(category.image);
    }
    res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
