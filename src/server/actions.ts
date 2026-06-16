"use server";

import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";

export async function getProducts(categoryId?: string) {
  return db.product.findMany({
    where: categoryId ? { categoryId } : {},
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductById(id: string) {
  return db.product.findUnique({
    where: { id },
    include: { category: true },
  });
}

export async function getCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export async function getStoreSettings() {
  const settings = await db.storeSettings.findFirst();
  return settings ?? { primaryColor: "#EC4899", isWhatsAppRequired: false };
}

export async function createOrder(data: {
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  items: object;
}) {
  return db.order.create({ data });
}

export async function getOrders() {
  return db.order.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string) {
  return db.order.findUnique({
    where: { id },
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return db.order.update({
    where: { id },
    data: { status },
  });
}

export async function deleteOrder(id: string) {
  return db.order.delete({ where: { id } });
}

export async function adminCreateProduct(data: {
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
  categoryId: string;
  requiredQuantityForDiscount?: number;
  discountAmount?: number;
}) {
  return db.product.create({ data });
}

export async function adminUpdateProduct(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    price: number;
    stockQuantity: number;
    imageUrl: string;
    categoryId: string;
    requiredQuantityForDiscount: number;
    discountAmount: number;
  }>
) {
  return db.product.update({ where: { id }, data });
}

export async function adminDeleteProduct(id: string) {
  return db.product.delete({ where: { id } });
}

export async function createCategory(data: { name: string; imageUrl: string }) {
  return db.category.create({ data });
}

export async function deleteCategory(id: string) {
  return db.category.delete({ where: { id } });
}

export async function updateStoreSettings(data: {
  primaryColor?: string;
  isWhatsAppRequired?: boolean;
}) {
  const existing = await db.storeSettings.findFirst();
  if (existing) {
    return db.storeSettings.update({ where: { id: existing.id }, data });
  }
  return db.storeSettings.create({ data });
}
