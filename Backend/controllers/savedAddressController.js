import SavedAddress from "../models/SavedAddress.js";
import User from "../models/User.js";

export const getSavedAddresses = async (req, res) => {
  try {
    const addresses = await SavedAddress.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.json({ success: true, count: addresses.length, data: addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSavedAddress = async (req, res) => {
  try {
    const { label, fullName, phone, address, city, pinCode, isDefault } = req.body;
    if (!address || !address.trim()) {
      return res.status(400).json({ success: false, message: "Complete address is required" });
    }

    const existingCount = await SavedAddress.countDocuments({ user: req.user._id });
    const makeDefault = Boolean(isDefault) || existingCount === 0;

    if (makeDefault) {
      await SavedAddress.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
      await User.findByIdAndUpdate(req.user._id, { address: address.trim() });
    }

    const created = await SavedAddress.create({
      user: req.user._id,
      label: (label || "Home").trim(),
      fullName: (fullName || req.user.name || "").trim(),
      phone: (phone || req.user.phone || "").trim(),
      address: address.trim(),
      city: (city || "").trim(),
      pinCode: (pinCode || "").trim(),
      isDefault: makeDefault,
    });

    const addresses = await SavedAddress.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.status(201).json({ success: true, item: created, data: addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSavedAddress = async (req, res) => {
  try {
    const { label, fullName, phone, address, city, pinCode, isDefault } = req.body;
    const target = await SavedAddress.findOne({ _id: req.params.id, user: req.user._id });
    if (!target) {
      return res.status(404).json({ success: false, message: "Saved address not found" });
    }

    if (isDefault) {
      await SavedAddress.updateMany(
        { user: req.user._id, _id: { $ne: target._id } },
        { $set: { isDefault: false } }
      );
      target.isDefault = true;
    }
    if (label !== undefined) target.label = label.trim() || "Home";
    if (fullName !== undefined) target.fullName = fullName.trim();
    if (phone !== undefined) target.phone = phone.trim();
    if (address !== undefined && address.trim()) target.address = address.trim();
    if (city !== undefined) target.city = city.trim();
    if (pinCode !== undefined) target.pinCode = pinCode.trim();

    await target.save();

    if (target.isDefault) {
      await User.findByIdAndUpdate(req.user._id, { address: target.address });
    }

    const addresses = await SavedAddress.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.json({ success: true, item: target, data: addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSavedAddress = async (req, res) => {
  try {
    const target = await SavedAddress.findOne({ _id: req.params.id, user: req.user._id });
    if (!target) {
      return res.status(404).json({ success: false, message: "Saved address not found" });
    }

    const wasDefault = target.isDefault;
    await target.deleteOne();

    if (wasDefault) {
      const nextDefault = await SavedAddress.findOne({ user: req.user._id }).sort({
        createdAt: -1,
      });
      if (nextDefault) {
        nextDefault.isDefault = true;
        await nextDefault.save();
        await User.findByIdAndUpdate(req.user._id, { address: nextDefault.address });
      } else {
        await User.findByIdAndUpdate(req.user._id, { address: "" });
      }
    }

    const addresses = await SavedAddress.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.json({ success: true, data: addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
