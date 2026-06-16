"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

interface ClientCartItem {
  productId: string;
  quantity: number;
}

interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: ClientCartItem[];
}

interface ResolvedCartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  requiredQuantityForDiscount: number | null;
  discountAmount: number | null;
}

function calculateServerTotal(items: ResolvedCartItem[]): number {
  let total = 0;

  for (const item of items) {
    let subtotal = item.price * item.quantity;

    if (
      item.requiredQuantityForDiscount !== null &&
      item.discountAmount !== null &&
      item.quantity >= item.requiredQuantityForDiscount
    ) {
      subtotal -= item.discountAmount;
    }

    total += subtotal;
  }

  return total;
}

async function sendTelegramNotification(order: {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  items: ResolvedCartItem[];
}) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn("Telegram credentials not configured — skipping notification");
    return;
  }

  const itemsList = order.items
    .map((item) => {
      const lineSubtotal = item.price * item.quantity;
      let line = `• ${item.name} × ${item.quantity} — $${(item.price * item.quantity).toFixed(2)}`;
      if (
        item.requiredQuantityForDiscount !== null &&
        item.discountAmount !== null &&
        item.quantity >= item.requiredQuantityForDiscount
      ) {
        line += ` (خصم -$${item.discountAmount.toFixed(2)}) → $${(lineSubtotal - item.discountAmount).toFixed(2)}`;
      }
      return line;
    })
    .join("\n");

  const message = [
    `🛒 *طلب جديد*`,
    ``,
    `📋 رقم الطلب: \`${order.id}\``,
    `👤 الاسم: ${order.customerName}`,
    `📱 الهاتف: ${order.customerPhone}`,
    `📍 العنوان: ${order.customerAddress}`,
    ``,
    `📦 المنتجات:`,
    itemsList,
    ``,
    `💰 الإجمالي: *$${order.totalAmount.toFixed(2)}*`,
  ].join("\n");

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "Markdown",
        }),
      }
    );

    if (!res.ok) {
      const errorBody = await res.text();
      console.error("Telegram API error:", res.status, errorBody);
    }
  } catch (err) {
    console.error("Failed to send Telegram notification:", err);
  }
}

export async function checkoutAction(data: CheckoutInput) {
  if (!data.items || data.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const productIds = data.items.map((item) => item.productId);

  const dbProducts = await db.product.findMany({
    where: { id: { in: productIds } },
  });

  if (dbProducts.length !== productIds.length) {
    const foundIds = new Set(dbProducts.map((p) => p.id));
    const missing = productIds.filter((id) => !foundIds.has(id));
    throw new Error(`Products not found: ${missing.join(", ")}`);
  }

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  const resolvedItems: ResolvedCartItem[] = [];
  const orderItemsPayload: { productId: string; name: string; price: number; quantity: number }[] = [];

  for (const clientItem of data.items) {
    const dbProduct = productMap.get(clientItem.productId);

    if (!dbProduct) {
      throw new Error(`Product ${clientItem.productId} not found`);
    }

    if (clientItem.quantity <= 0) {
      throw new Error(`Invalid quantity for "${dbProduct.name}": ${clientItem.quantity}`);
    }

    resolvedItems.push({
      productId: dbProduct.id,
      name: dbProduct.name,
      price: dbProduct.price,
      quantity: clientItem.quantity,
      requiredQuantityForDiscount: dbProduct.requiredQuantityForDiscount,
      discountAmount: dbProduct.discountAmount,
    });

    orderItemsPayload.push({
      productId: dbProduct.id,
      name: dbProduct.name,
      price: dbProduct.price,
      quantity: clientItem.quantity,
    });
  }

  const serverTotal = calculateServerTotal(resolvedItems);

  const order = await db.$transaction(async (tx) => {
    for (const clientItem of data.items) {
      const product = await tx.product.findUnique({
        where: { id: clientItem.productId },
      });
      if (!product) {
        throw new Error(`Product ${clientItem.productId} not found`);
      }
      if (clientItem.quantity > product.stockQuantity) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, requested: ${clientItem.quantity}`
        );
      }
      await tx.product.update({
        where: { id: clientItem.productId },
        data: { stockQuantity: { decrement: clientItem.quantity } },
      });
    }

    return tx.order.create({
      data: {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        totalAmount: serverTotal,
        status: "PENDING",
        items: orderItemsPayload as unknown as object,
      },
    });
  });

  await sendTelegramNotification({
    id: order.id,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerAddress: order.customerAddress ?? "",
    totalAmount: order.totalAmount,
    items: resolvedItems,
  });

  revalidatePath("/admin");

  return { orderId: order.id, total: serverTotal };
}
