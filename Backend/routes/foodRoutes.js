import foodController from "../controllers/foodController.js";
import { createCrudRouter } from "../utils/crudRouter.js";

export default createCrudRouter(foodController);
