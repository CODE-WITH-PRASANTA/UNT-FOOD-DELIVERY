import DeliveryBoy from "../models/DeliveryBoy.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

export const getDeliveryBoys = async (req, res) => {
  try {
    const boys = await DeliveryBoy.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: boys.length, data: boys });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDeliveryBoyById = async (req, res) => {
  try {
    const boy = await DeliveryBoy.findById(req.params.id).select("-password");
    if (!boy) {
      return res.status(404).json({ success: false, message: "Delivery boy not found" });
    }
    res.json({ success: true, data: boy });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDeliveryBoy = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const countryCode = req.body.countryCode?.trim() || "+91";
    const phone = req.body.phone?.trim();
    const email = req.body.email?.trim() || "";
    const address = req.body.address?.trim() || "";
    const city = req.body.city?.trim() || "";
    const location = req.body.location?.trim() || "";
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";
    const loginId = req.body.loginId?.trim().toLowerCase();
    const password = req.body.password;
    const image = req.uploadedImagePath || "";

    if (!name || !phone || !loginId || !password) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({
        success: false,
        message: "Name, phone, loginId, and password are required",
      });
    }

    const existing = await DeliveryBoy.findOne({ loginId });
    if (existing) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(409).json({ success: false, message: "Login ID is already taken" });
    }

    const boy = await DeliveryBoy.create({
      name,
      countryCode,
      phone,
      email,
      address,
      city,
      location,
      status,
      loginId,
      password,
      image,
    });

    const sanitized = boy.toObject();
    delete sanitized.password;

    res.status(201).json({
      success: true,
      message: "Delivery boy added successfully",
      data: sanitized,
    });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateDeliveryBoy = async (req, res) => {
  try {
    const existing = await DeliveryBoy.findById(req.params.id);
    if (!existing) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ success: false, message: "Delivery boy not found" });
    }

    const loginId = (req.body.loginId || existing.loginId).trim().toLowerCase();
    const duplicate = await DeliveryBoy.findOne({
      _id: { $ne: req.params.id },
      loginId,
    });
    if (duplicate) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(409).json({ success: false, message: "Login ID is already taken" });
    }

    existing.name = req.body.name?.trim() || existing.name;
    existing.countryCode = req.body.countryCode?.trim() || existing.countryCode;
    existing.phone = req.body.phone?.trim() || existing.phone;
    existing.email = req.body.email !== undefined ? req.body.email.trim() : existing.email;
    existing.address = req.body.address !== undefined ? req.body.address.trim() : existing.address;
    existing.city = req.body.city !== undefined ? req.body.city.trim() : existing.city;
    existing.location = req.body.location !== undefined ? req.body.location.trim() : existing.location;
    existing.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    existing.loginId = loginId;

    if (req.body.password && req.body.password.trim()) {
      existing.password = req.body.password;
    }

    if (req.uploadedImagePath) {
      if (existing.image) await deleteUploadedFile(existing.image);
      existing.image = req.uploadedImagePath;
    } else if (req.body.removeImage === "true") {
      if (existing.image) await deleteUploadedFile(existing.image);
      existing.image = "";
    }

    await existing.save();

    const sanitized = existing.toObject();
    delete sanitized.password;

    res.json({
      success: true,
      message: "Delivery boy updated successfully",
      data: sanitized,
    });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleDeliveryBoyStatus = async (req, res) => {
  try {
    const boy = await DeliveryBoy.findById(req.params.id);
    if (!boy) {
      return res.status(404).json({ success: false, message: "Delivery boy not found" });
    }
    boy.status = req.body.status || (boy.status === "Active" ? "Inactive" : "Active");
    await boy.save();
    const sanitized = boy.toObject();
    delete sanitized.password;
    res.json({ success: true, message: "Status updated", data: sanitized });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDeliveryBoy = async (req, res) => {
  try {
    const boy = await DeliveryBoy.findByIdAndDelete(req.params.id);
    if (!boy) {
      return res.status(404).json({ success: false, message: "Delivery boy not found" });
    }
    if (boy.image) {
      await deleteUploadedFile(boy.image);
    }
    res.json({ success: true, message: "Delivery boy deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
