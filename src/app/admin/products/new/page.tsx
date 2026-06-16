"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Image as ImageIcon,
  Check,
  Loader2,
  X,
  Camera,
} from "lucide-react";
import { createProductWithImage } from "@/server/productActions";
import { getCategories } from "@/server/actions";

interface Category {
  id: string;
  name: string;
  imageUrl: string;
  _count: { products: number };
}

export default function NewProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then((c) => setCategories(c as Category[]));
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setImageFile(file);
    setError("");

    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    if (imageFile) {
      formData.set("image", imageFile);
    }

    try {
      await createProductWithImage(formData);
    } catch (err) {
      console.error(err);
      setError("Failed to create product. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <button
        onClick={() => router.back()}
        className="mb-6 inline-flex items-center gap-2 text-sm text-foreground/50 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Admin
      </button>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="space-y-6 rounded-2xl border border-foreground/5 bg-background p-6 shadow-sm sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add New Product</h1>
          <p className="mt-1 text-sm text-foreground/50">
            Fill in the details below to add a product to your store.
          </p>
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground/70">
            Product Photo
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            name="imageFile"
            onChange={handleFileChange}
            className="hidden"
            id="product-image-input"
          />

          {imagePreview ? (
            <div className="relative overflow-hidden rounded-xl border border-foreground/10">
              <div className="relative aspect-video w-full bg-foreground/5">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-foreground/15 bg-foreground/[0.02] py-12 transition-colors hover:border-primary/40 hover:bg-primary/[0.02]"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground/5">
                <Camera className="h-6 w-6 text-foreground/30" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground/60">
                  Tap to choose a photo
                </p>
                <p className="mt-1 text-xs text-foreground/30">
                  PNG, JPG, WEBP — from your gallery
                </p>
              </div>
            </button>
          )}
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-sm font-medium text-foreground/70"
          >
            Product Name <span className="text-primary">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g. Wireless Headphones"
            className="w-full rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="mb-1.5 block text-sm font-medium text-foreground/70"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            placeholder="Describe the product..."
            className="w-full resize-none rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        {/* Price & Stock */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="price"
              className="mb-1.5 block text-sm font-medium text-foreground/70"
            >
              Price ($) <span className="text-primary">*</span>
            </label>
            <input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="0.00"
              className="w-full rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>
          <div>
            <label
              htmlFor="stockQuantity"
              className="mb-1.5 block text-sm font-medium text-foreground/70"
            >
              Stock Quantity <span className="text-primary">*</span>
            </label>
            <input
              id="stockQuantity"
              name="stockQuantity"
              type="number"
              min="0"
              required
              placeholder="0"
              className="w-full rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="categoryId"
            className="mb-1.5 block text-sm font-medium text-foreground/70"
          >
            Category <span className="text-primary">*</span>
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue=""
            className="w-full rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10"
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Discount Section */}
        <div className="rounded-xl border border-foreground/5 bg-foreground/[0.02] p-4">
          <div className="mb-3 flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-foreground/40" />
            <span className="text-sm font-medium text-foreground/60">
              Volume Discount (optional)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="requiredQuantityForDiscount"
                className="mb-1.5 block text-xs font-medium text-foreground/50"
              >
                Min. Quantity
              </label>
              <input
                id="requiredQuantityForDiscount"
                name="requiredQuantityForDiscount"
                type="number"
                min="1"
                placeholder="e.g. 3"
                className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary"
              />
            </div>
            <div>
              <label
                htmlFor="discountAmount"
                className="mb-1.5 block text-xs font-medium text-foreground/50"
              >
                Discount ($)
              </label>
              <input
                id="discountAmount"
                name="discountAmount"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 10.00"
                className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Creating Product...
            </>
          ) : (
            <>
              <Check className="h-5 w-5" />
              Create Product
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
}
