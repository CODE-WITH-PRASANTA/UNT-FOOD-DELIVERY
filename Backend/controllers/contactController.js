import Contact from "../models/Contact.js";
import { createCrudController } from "../utils/crudFactory.js";

export default createCrudController(Contact, "Contact");
