import contactController from "../controllers/contactController.js";
import { createCrudRouter } from "../utils/crudRouter.js";

export default createCrudRouter(contactController);
