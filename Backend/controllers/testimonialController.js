import Testimonial from "../models/Testimonial.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

export const getTestimonials = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status.toLowerCase();
    const items = await Testimonial.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createTestimonial = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const location = req.body.location?.trim();
    const rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
    const html = req.body.html || "";
    const image = req.uploadedImagePath || "";

    if (!name || name.length < 2) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Full name is required" });
    }
    if (!location || location.length < 2) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Location is required" });
    }
    if (!html.replace(/<[^>]*>/g, "").trim()) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ success: false, message: "Review text is required" });
    }

    const testimonial = await Testimonial.create({
      name,
      location,
      rating,
      html,
      image,
      status: "draft",
    });

    res.status(201).json({
      success: true,
      message: "Review submitted for approval",
      data: testimonial,
    });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleTestimonialStatus = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: "Testimonial not found" });
    }
    testimonial.status =
      req.body.status || (testimonial.status === "published" ? "draft" : "published");
    await testimonial.save();
    res.json({ success: true, message: "Status updated", data: testimonial });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: "Testimonial not found" });
    }
    if (testimonial.image) {
      await deleteUploadedFile(testimonial.image);
    }
    res.json({ success: true, message: "Testimonial deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
