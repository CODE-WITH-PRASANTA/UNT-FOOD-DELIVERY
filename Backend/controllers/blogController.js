import Blog, { slugifyTitle } from "../models/Blog.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

export const getBlogs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status.toLowerCase();
    const blogs = await Blog.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: blogs.length, data: blogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    let blog = await Blog.findOne({ slug });
    if (!blog && /^[0-9a-fA-F]{24}$/.test(slug)) {
      blog = await Blog.findById(slug);
    }
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBlog = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const category = req.body.category?.trim();
    const content = req.body.content || "";
    const status = (req.body.status || "published").toLowerCase();
    const metaTitle = req.body.metaTitle?.trim() || "";
    const metaDescription = req.body.metaDescription?.trim() || "";
    const metaKeywords = req.body.metaKeywords?.trim() || "";
    const image = req.uploadedImagePath || req.body.image || null;

    if (!title || !category || !content.trim()) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({
        success: false,
        message: "Title, category, and blog description are required",
      });
    }

    const plainText = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const excerpt = plainText.slice(0, 140);

    const blog = await Blog.create({
      title,
      category,
      content,
      excerpt,
      status,
      image,
      metaTitle,
      metaDescription,
      metaKeywords,
    });

    res.status(201).json({ success: true, message: "Blog published successfully", data: blog });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const existingBlog = await Blog.findById(req.params.id);
    if (!existingBlog) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    const title = req.body.title?.trim();
    const category = req.body.category?.trim();
    const content = req.body.content || "";
    const status = (req.body.status || existingBlog.status || "published").toLowerCase();
    const metaTitle = req.body.metaTitle?.trim() ?? existingBlog.metaTitle;
    const metaDescription = req.body.metaDescription?.trim() ?? existingBlog.metaDescription;
    const metaKeywords = req.body.metaKeywords?.trim() ?? existingBlog.metaKeywords;

    if (!title || !category || !content.trim()) {
      if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
      return res.status(400).json({
        success: false,
        message: "Title, category, and blog description are required",
      });
    }

    let image = existingBlog.image;
    if (req.uploadedImagePath) {
      if (existingBlog.image) await deleteUploadedFile(existingBlog.image);
      image = req.uploadedImagePath;
    } else if (req.body.removeImage === "true") {
      if (existingBlog.image) await deleteUploadedFile(existingBlog.image);
      image = null;
    }

    const plainText = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const excerpt = plainText.slice(0, 140);

    const baseSlug = slugifyTitle(title);
    let slug = baseSlug;
    let counter = 1;
    while (await Blog.findOne({ slug, _id: { $ne: req.params.id } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        title,
        slug,
        category,
        content,
        excerpt,
        status,
        image,
        metaTitle,
        metaDescription,
        metaKeywords,
      },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Blog updated successfully", data: blog });
  } catch (error) {
    if (req.uploadedImagePath) await deleteUploadedFile(req.uploadedImagePath);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const toggleBlogStatus = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    blog.status =
      req.body.status || (blog.status === "published" ? "draft" : "published");
    await blog.save();
    res.json({ success: true, message: "Blog status updated", data: blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    if (blog.image) {
      await deleteUploadedFile(blog.image);
    }
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
