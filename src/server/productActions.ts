"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import fs from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function createProductWithImage(formData: FormData) {
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const price = parseFloat(formData.get("price") as string);
  const stockQuantity = parseInt(formData.get("stockQuantity") as string);
  const categoryId = formData.get("categoryId") as string;
  const requiredQuantityForDiscount = formData.get("requiredQuantityForDiscount")
    ? parseInt(formData.get("requiredQuantityForDiscount") as string)
    : null;
  const discountAmount = formData.get("discountAmount")
    ? parseFloat(formData.get("discountAmount") as string)
    : null;

  if (!name || isNaN(price) || isNaN(stockQuantity) || !categoryId) {
    throw new Error("Missing required fields");
  }

  const imageFile = formData.get("image") as File | null;
  let imageUrl: string | null = null;

  if (imageFile && imageFile.size > 0) {
    if (!ALLOWED_TYPES.includes(imageFile.type)) {
      throw new Error("File must be a JPEG, PNG, WEBP, or GIF image");
    }
    if (imageFile.size > MAX_FILE_SIZE) {
      throw new Error("File size must be less than 5MB");
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const ext = path.extname(imageFile.name).toLowerCase();
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".png";
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}${safeExt}`;
    const filePath = path.join(UPLOAD_DIR, filename);

    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await fs.promises.writeFile(filePath, buffer);

    imageUrl = `/uploads/${filename}`;
  }

  await db.product.create({
    data: {
      name,
      description,
      price,
      stockQuantity,
      categoryId,
      requiredQuantityForDiscount,
      discountAmount,
      imageUrl,
    },
  });

  revalidatePath("/admin");
  redirect("/admin");
}
