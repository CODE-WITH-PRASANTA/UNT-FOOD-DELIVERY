import Restaurant from "../models/Restaurant.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

const DOC_FIELDS = ["fssaiDoc", "gstDoc", "panDoc", "bankDoc"];

const cleanupUploadedDocs = async (docsObj = {}) => {
  for (const field of DOC_FIELDS) {
    if (docsObj[field]) await deleteUploadedFile(docsObj[field]);
  }
};

export const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: restaurants.length, data: restaurants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select("-password");
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    res.json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createRestaurant = async (req, res) => {
  const uploadedDocs = req.uploadedDocs || {};
  try {
    const restaurantName = req.body.restaurantName?.trim() || "";
    const ownerName = req.body.ownerName?.trim() || "";
    const countryCode = req.body.countryCode?.trim() || "+91";
    const supportNumber = req.body.supportNumber?.trim() || "";
    const email = req.body.email?.trim().toLowerCase() || "";
    const category = req.body.category?.trim() || "";
    const address = req.body.address?.trim() || "";
    const city = req.body.city?.trim() || "";
    const pinCode = req.body.pinCode?.trim() || "";
    const loginId = req.body.loginId?.trim().toLowerCase() || undefined;
    const password = req.body.password || "";

    if (loginId) {
      const existing = await Restaurant.findOne({ loginId });
      if (existing) {
        await cleanupUploadedDocs(uploadedDocs);
        return res.status(409).json({ success: false, message: "Login ID is already taken" });
      }
    }

    const restaurant = await Restaurant.create({
      restaurantName,
      ownerName,
      countryCode,
      supportNumber,
      email,
      category,
      address,
      city,
      pinCode,
      description: req.body.description || "",
      fssaiNumber: req.body.fssaiNumber?.trim() || "",
      gstNumber: req.body.gstNumber?.trim() || "",
      panNumber: req.body.panNumber?.trim() || "",
      bankDetails: req.body.bankDetails?.trim() || "",
      accountHolder: req.body.accountHolder?.trim() || "",
      ifscCode: req.body.ifscCode?.trim() || "",
      fssaiDoc: uploadedDocs.fssaiDoc || "",
      gstDoc: uploadedDocs.gstDoc || "",
      panDoc: uploadedDocs.panDoc || "",
      bankDoc: uploadedDocs.bankDoc || "",
      loginId,
      password,
      status: req.body.status || "Pending",
    });

    const sanitized = restaurant.toObject();
    delete sanitized.password;

    res.status(201).json({
      success: true,
      message: "Restaurant submitted successfully",
      data: sanitized,
    });
  } catch (error) {
    await cleanupUploadedDocs(uploadedDocs);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateRestaurant = async (req, res) => {
  const uploadedDocs = req.uploadedDocs || {};
  try {
    const existing = await Restaurant.findById(req.params.id);
    if (!existing) {
      await cleanupUploadedDocs(uploadedDocs);
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    const loginId = req.body.loginId !== undefined
      ? req.body.loginId.trim().toLowerCase() || undefined
      : existing.loginId;
    if (loginId) {
      const duplicate = await Restaurant.findOne({ _id: { $ne: req.params.id }, loginId });
      if (duplicate) {
        await cleanupUploadedDocs(uploadedDocs);
        return res.status(409).json({ success: false, message: "Login ID is already taken" });
      }
    }

    const textFields = [
      "restaurantName",
      "ownerName",
      "countryCode",
      "supportNumber",
      "email",
      "category",
      "address",
      "city",
      "pinCode",
      "description",
      "fssaiNumber",
      "gstNumber",
      "panNumber",
      "bankDetails",
      "accountHolder",
      "ifscCode",
      "status",
    ];
    for (const field of textFields) {
      if (req.body[field] !== undefined) {
        existing[field] = typeof req.body[field] === "string" && field !== "description"
          ? req.body[field].trim()
          : req.body[field];
      }
    }
    existing.loginId = loginId;

    if (req.body.password && req.body.password.trim()) {
      existing.password = req.body.password;
    }

    for (const docField of DOC_FIELDS) {
      if (uploadedDocs[docField]) {
        if (existing[docField]) await deleteUploadedFile(existing[docField]);
        existing[docField] = uploadedDocs[docField];
      }
    }

    await existing.save();

    const sanitized = existing.toObject();
    delete sanitized.password;

    res.json({
      success: true,
      message: "Restaurant updated successfully",
      data: sanitized,
    });
  } catch (error) {
    await cleanupUploadedDocs(uploadedDocs);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateRestaurantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select("-password");
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    res.json({ success: true, message: "Status updated", data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    await cleanupUploadedDocs(restaurant);
    res.json({ success: true, message: "Restaurant deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
