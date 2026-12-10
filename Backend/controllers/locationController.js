import Location from "../models/Location.js";

let cachedStates = null;
const cachedCitiesByState = new Map();
const cachedCoords = new Map();

export const getStates = async (req, res) => {
  try {
    if (cachedStates) {
      return res.json({ success: true, count: cachedStates.length, data: cachedStates });
    }
    const response = await fetch("https://countriesnow.space/api/v0.1/countries/states", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: req.query.country || "India" }),
    });
    const json = await response.json();
    const states = (json?.data?.states || []).map((s) => s.name).sort((a, b) => a.localeCompare(b));
    cachedStates = states;
    res.json({ success: true, count: states.length, data: states });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCitiesByState = async (req, res) => {
  try {
    const state = (req.query.state || "").trim();
    if (!state) {
      return res.status(400).json({ success: false, message: "State query parameter is required" });
    }
    if (cachedCitiesByState.has(state)) {
      const cities = cachedCitiesByState.get(state);
      return res.json({ success: true, count: cities.length, data: cities });
    }
    const response = await fetch("https://countriesnow.space/api/v0.1/countries/state/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: req.query.country || "India", state }),
    });
    const json = await response.json();
    const cities = Array.isArray(json?.data) ? [...json.data].sort((a, b) => a.localeCompare(b)) : [];
    cachedCitiesByState.set(state, cities);
    res.json({ success: true, count: cities.length, data: cities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const geocodeLocation = async (req, res) => {
  try {
    const city = (req.query.city || "").trim();
    const state = (req.query.state || "").trim();
    const key = `${city}|${state}`;
    if (cachedCoords.has(key)) {
      return res.json({ success: true, data: cachedCoords.get(key) });
    }
    const q = encodeURIComponent([city, state, "India"].filter(Boolean).join(", "));
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, {
      headers: { "User-Agent": "UNT-Food-Delivery/1.0" },
    });
    const results = await response.json();
    const coords = results?.[0]
      ? { lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) }
      : { lat: 20.2961, lng: 85.8245 };
    cachedCoords.set(key, coords);
    res.json({ success: true, data: coords });
  } catch {
    res.json({ success: true, data: { lat: 20.2961, lng: 85.8245 } });
  }
};

export const reverseGeocodeLocation = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "lat and lng are required" });
    }
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&format=json&addressdetails=1`,
      { headers: { "User-Agent": "UNT-Food-Delivery/1.0" } }
    );
    const data = await response.json();
    const addr = data?.address || {};
    res.json({
      success: true,
      data: {
        state: addr.state || "",
        city: addr.city || addr.town || addr.state_district || addr.county || "",
        place: addr.suburb || addr.neighbourhood || addr.village || addr.road || data?.name || "",
        pincode: (addr.postcode || "").replace(/\D/g, "").slice(0, 6),
        displayName: data?.display_name || "",
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({ createdAt: -1 });
    res.json({ success: true, count: locations.length, data: locations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLocationById = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) {
      return res.status(404).json({ success: false, message: "Location not found" });
    }
    res.json({ success: true, data: location });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createLocation = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const state = req.body.state?.trim();
    const city = req.body.city?.trim();
    const place = req.body.place?.trim();
    const pincode = req.body.pincode?.trim();
    const popular = Boolean(req.body.popular);
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Location name must be at least 2 characters" });
    }
    if (!state || !city) {
      return res.status(400).json({ success: false, message: "State and city are required" });
    }
    if (!place || place.length < 2) {
      return res.status(400).json({ success: false, message: "Place must be at least 2 characters" });
    }
    if (!pincode || !/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({ success: false, message: "Enter a valid 6-digit pincode" });
    }

    const existing = await Location.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      return res.status(409).json({ success: false, message: "This location already exists" });
    }

    const location = await Location.create({
      name,
      state,
      city,
      place,
      pincode,
      popular,
      status,
    });

    res.status(201).json({ success: true, message: "Location added successfully", data: location });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateLocation = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const state = req.body.state?.trim();
    const city = req.body.city?.trim();
    const place = req.body.place?.trim();
    const pincode = req.body.pincode?.trim();
    const popular = Boolean(req.body.popular);
    const status = req.body.status === "Inactive" ? "Inactive" : "Active";

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Location name must be at least 2 characters" });
    }
    if (!state || !city) {
      return res.status(400).json({ success: false, message: "State and city are required" });
    }
    if (!place || place.length < 2) {
      return res.status(400).json({ success: false, message: "Place must be at least 2 characters" });
    }
    if (!pincode || !/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({ success: false, message: "Enter a valid 6-digit pincode" });
    }

    const duplicate = await Location.findOne({
      _id: { $ne: req.params.id },
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (duplicate) {
      return res.status(409).json({ success: false, message: "This location already exists" });
    }

    const location = await Location.findByIdAndUpdate(
      req.params.id,
      { name, state, city, place, pincode, popular, status },
      { new: true, runValidators: true }
    );
    if (!location) {
      return res.status(404).json({ success: false, message: "Location not found" });
    }

    res.json({ success: true, message: "Location updated successfully", data: location });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleLocationStatus = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) {
      return res.status(404).json({ success: false, message: "Location not found" });
    }
    location.status =
      req.body.status || (location.status === "Active" ? "Inactive" : "Active");
    await location.save();
    res.json({ success: true, message: "Location status updated", data: location });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) {
      return res.status(404).json({ success: false, message: "Location not found" });
    }
    res.json({ success: true, message: "Location deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
