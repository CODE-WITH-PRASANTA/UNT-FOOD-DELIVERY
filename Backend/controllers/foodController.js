import Food from "../models/Food.js";
import { createCrudController } from "../utils/crudFactory.js";

export default createCrudController(Food, "Food");
