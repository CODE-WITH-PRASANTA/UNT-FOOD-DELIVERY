import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";
import { sendRestaurantCredentialsEmail } from "../utils/mailer.js";

const generateLoginId = (name = "") => {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8) || "rest";
  return `${slug}${Math.floor(1000 + Math.random() * 9000)}`;
};

const generateTempPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Unt@${code}${Math.floor(10 + Math.random() * 89)}`;
};

const DOC_FIELDS = ["restaurantImage", "fssaiDoc", "gstDoc", "panDoc", "bankDoc"];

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
    const loginId = (req.body.loginId?.trim().toLowerCase() || generateLoginId(restaurantName));
    const rawPassword = req.body.password?.trim() || generateTempPassword();
    const commissionPercent =
      req.body.commissionPercent !== undefined && req.body.commissionPercent !== ""
        ? Number(req.body.commissionPercent)
        : 10;

    if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) {
      await cleanupUploadedDocs(uploadedDocs);
      return res.status(400).json({ success: false, message: "Commission percent must be between 0 and 100" });
    }

    const existingLogin = await Restaurant.findOne({ loginId });
    if (existingLogin) {
      await cleanupUploadedDocs(uploadedDocs);
      return res.status(409).json({ success: false, message: "Login ID is already taken" });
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
      restaurantImage: uploadedDocs.restaurantImage || "",
      fssaiDoc: uploadedDocs.fssaiDoc || "",
      gstDoc: uploadedDocs.gstDoc || "",
      panDoc: uploadedDocs.panDoc || "",
      bankDoc: uploadedDocs.bankDoc || "",
      loginId,
      password: rawPassword,
      commissionPercent,
      status: req.body.status || "Pending",
    });

    const userEmail = email || `${loginId}@restaurant.unt`;
    let linkedUser = await User.findOne({ email: userEmail });
    if (linkedUser) {
      linkedUser.username = loginId;
      linkedUser.password = rawPassword;
      linkedUser.role = "restaurant";
      linkedUser.restaurant = restaurant._id;
      linkedUser.mustResetPassword = true;
      await linkedUser.save();
    } else {
      await User.create({
        name: restaurantName || ownerName || loginId,
        username: loginId,
        email: userEmail,
        password: rawPassword,
        role: "restaurant",
        restaurant: restaurant._id,
        mustResetPassword: true,
        phone: supportNumber,
        address,
      });
    }

    const mailResult = await sendRestaurantCredentialsEmail({
      to: email,
      restaurantName,
      ownerName,
      loginId,
      tempPassword: rawPassword,
    });

    const sanitized = restaurant.toObject();
    delete sanitized.password;

    res.status(201).json({
      success: true,
      message: mailResult.sent
        ? `Restaurant added & credentials emailed to ${email}`
        : "Restaurant added with auto-generated credentials",
      emailSent: mailResult.sent,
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
    if (req.body.commissionPercent !== undefined && req.body.commissionPercent !== "") {
      const commissionPercent = Number(req.body.commissionPercent);
      if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) {
        await cleanupUploadedDocs(uploadedDocs);
        return res.status(400).json({ success: false, message: "Commission percent must be between 0 and 100" });
      }
      existing.commissionPercent = commissionPercent;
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
