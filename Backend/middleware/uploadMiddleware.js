import fs from "fs";
import path from "path";
import multer from "multer";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, "..");

const IMAGE_EXTS = /\.(jpe?g|png|gif|webp|avif|svg|bmp|ico|tiff?|heic|heif|jfif|pjpeg|pjp|apng)$/i;

const isImageFile = (file) =>
  Boolean(file?.mimetype?.startsWith("image/") || IMAGE_EXTS.test(file?.originalname || ""));

const saveProcessedImage = async ({ file, uploadDir, baseName, unique, width, height, fit = "cover" }) => {
  const isSvg = file.mimetype === "image/svg+xml" || /\.svg$/i.test(file.originalname || "");
  if (isSvg) {
    const filename = `${baseName}-${unique}.svg`;
    await fs.promises.writeFile(path.join(uploadDir, filename), file.buffer);
    return filename;
  }

  try {
    const filename = `${baseName}-${unique}.webp`;
    await sharp(file.buffer)
      .resize(width, height, { fit, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(path.join(uploadDir, filename));
    return filename;
  } catch {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
    const safeExt = /^\.[a-z0-9]{1,8}$/i.test(ext) ? ext : ".png";
    const filename = `${baseName}-${unique}${safeExt}`;
    await fs.promises.writeFile(path.join(uploadDir, filename), file.buffer);
    return filename;
  }
};

const createUploader = (maxSizeBytes) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeBytes },
    fileFilter: (req, file, cb) => {
      if (!isImageFile(file)) {
        return cb(new Error("Only image files are allowed"));
      }
      cb(null, true);
    },
  });

const createImageProcessor = ({ folder, nameField, width, height }) => {
  const uploadDir = path.join(BACKEND_ROOT, "uploads", folder);
  fs.mkdirSync(uploadDir, { recursive: true });

  return async (req, res, next) => {
    try {
      if (!req.file) return next();

      fs.mkdirSync(uploadDir, { recursive: true });

      const rawName = (req.body[nameField] || folder)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || folder;

      const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      const filename = await saveProcessedImage({
        file: req.file,
        uploadDir,
        baseName: rawName,
        unique,
        width,
        height,
      });

      req.uploadedImagePath = `/uploads/${folder}/${filename}`;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const uploadCategoryImage = createUploader(2 * 1024 * 1024).single("image");
export const processCategoryImage = createImageProcessor({
  folder: "category",
  nameField: "name",
  width: 400,
  height: 400,
});

export const uploadBlogImage = createUploader(5 * 1024 * 1024).single("image");
export const processBlogImage = createImageProcessor({
  folder: "blog",
  nameField: "title",
  width: 1200,
  height: 750,
});

export const uploadDeliveryBoyImage = createUploader(2 * 1024 * 1024).single("image");
export const processDeliveryBoyImage = createImageProcessor({
  folder: "delivery-boy",
  nameField: "name",
  width: 400,
  height: 400,
});

export const uploadTestimonialImage = createUploader(5 * 1024 * 1024).single("image");
export const processTestimonialImage = createImageProcessor({
  folder: "testimonial",
  nameField: "name",
  width: 300,
  height: 300,
});

export const uploadProfileAvatar = createUploader(2 * 1024 * 1024).single("avatar");
export const processProfileAvatar = createImageProcessor({
  folder: "profile",
  nameField: "name",
  width: 300,
  height: 300,
});

const createMultiImageProcessor = ({ folder, nameField, width, height }) => {
  const uploadDir = path.join(BACKEND_ROOT, "uploads", folder);
  fs.mkdirSync(uploadDir, { recursive: true });

  return async (req, res, next) => {
    try {
      req.uploadedImagePaths = [];
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) return next();

      fs.mkdirSync(uploadDir, { recursive: true });
      const baseName =
        (req.body[nameField] || folder)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || folder;

      for (const file of files) {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        const filename = await saveProcessedImage({
          file,
          uploadDir,
          baseName,
          unique,
          width,
          height,
        });
        req.uploadedImagePaths.push(`/uploads/${folder}/${filename}`);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const uploadFoodCategoryImages = createUploader(2 * 1024 * 1024).array("images", 10);
export const processFoodCategoryImages = createMultiImageProcessor({
  folder: "food-category",
  nameField: "name",
  width: 300,
  height: 300,
});

export const uploadFoodImages = createUploader(2 * 1024 * 1024).array("images", 10);
export const processFoodImages = createMultiImageProcessor({
  folder: "food",
  nameField: "name",
  width: 500,
  height: 500,
});

export const uploadComboPackImages = createUploader(2 * 1024 * 1024).array("images", 10);
export const processComboPackImages = createMultiImageProcessor({
  folder: "combopack",
  nameField: "name",
  width: 500,
  height: 500,
});

const RESTAURANT_UPLOAD_DIR = path.join(BACKEND_ROOT, "uploads", "restaurant");
fs.mkdirSync(RESTAURANT_UPLOAD_DIR, { recursive: true });

export const uploadRestaurantDocs = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isPdf = file.mimetype === "application/pdf" || /\.pdf$/i.test(file.originalname || "");
    if (!isPdf && !isImageFile(file)) {
      return cb(new Error("Only PDF or image files are allowed"));
    }
    cb(null, true);
  },
}).fields([
  { name: "restaurantImage", maxCount: 1 },
  { name: "fssaiDoc", maxCount: 1 },
  { name: "gstDoc", maxCount: 1 },
  { name: "panDoc", maxCount: 1 },
  { name: "bankDoc", maxCount: 1 },
]);

export const processRestaurantDocs = async (req, res, next) => {
  try {
    req.uploadedDocs = {};
    if (!req.files) return next();

    fs.mkdirSync(RESTAURANT_UPLOAD_DIR, { recursive: true });
    const baseName = (req.body.restaurantName || "restaurant")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "restaurant";

    for (const [field, fileArr] of Object.entries(req.files)) {
      const file = fileArr?.[0];
      if (!file) continue;
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

      if (file.mimetype === "application/pdf" || /\.pdf$/i.test(file.originalname || "")) {
        const filename = `${baseName}-${field}-${unique}.pdf`;
        await fs.promises.writeFile(path.join(RESTAURANT_UPLOAD_DIR, filename), file.buffer);
        req.uploadedDocs[field] = `/uploads/restaurant/${filename}`;
      } else {
        const filename = await saveProcessedImage({
          file,
          uploadDir: RESTAURANT_UPLOAD_DIR,
          baseName: `${baseName}-${field}`,
          unique,
          width: 1200,
          height: 1200,
          fit: "inside",
        });
        req.uploadedDocs[field] = `/uploads/restaurant/${filename}`;
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const deleteUploadedFile = async (relativePath) => {
  if (!relativePath || !relativePath.startsWith("/uploads/")) return;
  const fullPath = path.join(BACKEND_ROOT, relativePath.replace(/^\//, ""));
  try {
    await fs.promises.unlink(fullPath);
  } catch {
    // Ignore if file already missing
  }
};
