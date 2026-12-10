import BlogCategory from "../models/BlogCategory.js";

export const getBlogCategories = async (req, res) => {
  try {
    const categories = await BlogCategory.find().sort({ createdAt: -1 });
    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBlogCategoryById = async (req, res) => {
  try {
    const category = await BlogCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Blog category not found" });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBlogCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const status = req.body.status || "active";

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }

    const existing = await BlogCategory.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      return res.status(409).json({ success: false, message: "Blog category already exists" });
    }

    const category = await BlogCategory.create({ name, description, status });
    res.status(201).json({ success: true, message: "Blog category created", data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateBlogCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim() || "";
    const status = req.body.status || "active";

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Category name must be at least 2 characters" });
    }

    const duplicate = await BlogCategory.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      return res.status(409).json({ success: false, message: "Blog category already exists" });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const category = await BlogCategory.findByIdAndUpdate(
      req.params.id,
      { name, slug, description, status },
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ success: false, message: "Blog category not found" });
    }

    res.json({ success: true, message: "Blog category updated", data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleBlogCategoryStatus = async (req, res) => {
  try {
    const category = await BlogCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Blog category not found" });
    }
    category.status = req.body.status || (category.status === "active" ? "inactive" : "active");
    await category.save();
    res.json({ success: true, message: "Status updated", data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBlogCategory = async (req, res) => {
  try {
    const category = await BlogCategory.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Blog category not found" });
    }
    res.json({ success: true, message: "Blog category deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
