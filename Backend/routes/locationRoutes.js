import { Router } from "express";
import {
  getStates,
  getCitiesByState,
  geocodeLocation,
  reverseGeocodeLocation,
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  toggleLocationStatus,
  deleteLocation,
} from "../controllers/locationController.js";

const router = Router();

router.get("/states", getStates);
router.get("/cities", getCitiesByState);
router.get("/geocode", geocodeLocation);
router.get("/reverse-geocode", reverseGeocodeLocation);
router.get("/", getLocations);
router.get("/:id", getLocationById);
router.post("/", createLocation);
router.put("/:id", updateLocation);
router.patch("/:id/status", toggleLocationStatus);
router.delete("/:id", deleteLocation);

export default router;
