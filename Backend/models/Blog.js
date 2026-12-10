import mongoose from "mongoose";

export const slugifyTitle = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || `blog-${Date.now()}`;

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, unique: true, sparse: true },
    category: { type: String, required: true, trim: true },
    author: { type: String, default: "UNT Editorial" },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    image: { type: String, default: null },
    status: { type: String, enum: ["published", "draft", "scheduled"], default: "published" },
    metaTitle: { type: String, default: "", trim: true },
    metaDescription: { type: String, default: "", trim: true },
    metaKeywords: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

blogSchema.pre("save", async function () {
  if (!this.slug || this.isModified("title")) {
    const base = slugifyTitle(this.title);
    let candidate = base;
    let counter = 1;
    while (
      await mongoose.models.Blog.findOne({
        slug: candidate,
        _id: { $ne: this._id },
      })
    ) {
      candidate = `${base}-${counter++}`;
    }
    this.slug = candidate;
  }
});

export default mongoose.model("Blog", blogSchema);
