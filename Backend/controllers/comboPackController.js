import ComboPack from "../models/ComboPack.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

const cleanupFiles = async (paths = []) => {
  for (const p of paths) {
    if (p && p.startsWith("/uploads/combopack/")) {
      await deleteUploadedFile(p);
    }
  }
};

export const getComboPacks = async (req, res) => {
  try {
    const items = await ComboPack.find().sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getComboPackById = async (req, res) => {
  try {
    const item = await ComboPack.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Combo pack not found" });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createComboPack = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const name = req.body.name?.trim();
    const original = Number(req.body.original);
    const offer = Number(req.body.offer);
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";

    let includedFoods = [];
    if (req.body.includedFoods) {
      try {
        const parsed = JSON.parse(req.body.includedFoods);
        if (Array.isArray(parsed)) includedFoods = parsed;
      } catch {
        includedFoods = [];
      }
    }

    const description =
      req.body.description?.trim() ||
      includedFoods.map((f) => f.name).filter(Boolean).join(" + ");

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Combo pack name must be at least 2 characters" });
    }

    if (includedFoods.length === 0 && !description) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Please select at least one food item" });
    }

    if (!Number.isFinite(original) || original <= 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Original price must be greater than 0" });
    }

    if (!Number.isFinite(offer) || offer <= 0 || offer >= original) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Offer price must be greater than 0 and less than original price" });
    }

    const existing = await ComboPack.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A combo pack with this name already exists" });
    }

    let foodImages = [];
    if (req.body.foodImages) {
      try {
        const parsed = JSON.parse(req.body.foodImages);
        if (Array.isArray(parsed)) foodImages = parsed.filter(Boolean);
      } catch {
        foodImages = [];
      }
    }

    const images = uploaded.length > 0 ? uploaded : foodImages;

    const item = await ComboPack.create({
      name,
      description,
      includedFoods,
      original,
      offer,
      images,
      status,
      featured,
    });

    res.status(201).json({ success: true, message: "Combo pack created", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateComboPack = async (req, res) => {
  const uploaded = req.uploadedImagePaths || [];
  try {
    const existingItem = await ComboPack.findById(req.params.id);
    if (!existingItem) {
      await cleanupFiles(uploaded);
      return res.status(404).json({ success: false, message: "Combo pack not found" });
    }

    const name = req.body.name?.trim();
    const original = Number(req.body.original);
    const offer = Number(req.body.offer);
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const featured = req.body.featured === true || req.body.featured === "true";

    let includedFoods = existingItem.includedFoods || [];
    if (req.body.includedFoods !== undefined) {
      try {
        const parsed = JSON.parse(req.body.includedFoods);
        if (Array.isArray(parsed)) includedFoods = parsed;
      } catch {
        /* keep existing */
      }
    }

    const description =
      req.body.description?.trim() ||
      includedFoods.map((f) => f.name).filter(Boolean).join(" + ");

    if (!name || name.length < 2) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Combo pack name must be at least 2 characters" });
    }

    if (includedFoods.length === 0 && !description) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Please select at least one food item" });
    }

    if (!Number.isFinite(original) || original <= 0) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Original price must be greater than 0" });
    }

    if (!Number.isFinite(offer) || offer <= 0 || offer >= original) {
      await cleanupFiles(uploaded);
      return res.status(400).json({ success: false, message: "Offer price must be greater than 0 and less than original price" });
    }

    const duplicate = await ComboPack.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      await cleanupFiles(uploaded);
      return res.status(409).json({ success: false, message: "A combo pack with this name already exists" });
    }

    let keptImages = Array.isArray(existingItem.images) ? [...existingItem.images] : [];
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

    let foodImages = [];
    if (req.body.foodImages) {
      try {
        const parsed = JSON.parse(req.body.foodImages);
        if (Array.isArray(parsed)) foodImages = parsed.filter(Boolean);
      } catch {
        foodImages = [];
      }
    }

    const images = [...keptImages, ...uploaded];
    const finalImages = images.length > 0 ? images : foodImages;

    const item = await ComboPack.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        includedFoods,
        original,
        offer,
        images: finalImages,
        status,
        featured,
      },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Combo pack updated", data: item });
  } catch (error) {
    await cleanupFiles(uploaded);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleComboPackStatus = async (req, res) => {
  try {
    const item = await ComboPack.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Combo pack not found" });
    }
    item.status = req.body?.status || (item.status === "Active" ? "Inactive" : "Active");
    await item.save();
    res.json({ success: true, message: "Status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleComboPackFeatured = async (req, res) => {
  try {
    const item = await ComboPack.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Combo pack not found" });
    }
    item.featured = !item.featured;
    await item.save();
    res.json({ success: true, message: "Featured status updated", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteComboPack = async (req, res) => {
  try {
    const item = await ComboPack.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Combo pack not found" });
    }
    await cleanupFiles(item.images || []);
    res.json({ success: true, message: "Combo pack deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
