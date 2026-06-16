import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // Clean existing data
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.storeSettings.deleteMany();

  // Create store settings
  await db.storeSettings.create({
    data: {
      primaryColor: "#EC4899",
      isWhatsAppRequired: true,
    },
  });

  // Create categories
  const electronics = await db.category.create({
    data: {
      name: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400",
    },
  });

  const clothing = await db.category.create({
    data: {
      name: "Clothing",
      imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400",
    },
  });

  const accessories = await db.category.create({
    data: {
      name: "Accessories",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    },
  });

  // Create products
  await db.product.createMany({
    data: [
      {
        name: "Wireless Headphones Pro",
        description: "Premium noise-cancelling wireless headphones with 30-hour battery life and crystal-clear audio.",
        price: 79.99,
        stockQuantity: 45,
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        categoryId: electronics.id,
        requiredQuantityForDiscount: 3,
        discountAmount: 15.0,
      },
      {
        name: "Smart Watch Ultra",
        description: "Advanced fitness tracking, heart rate monitoring, and seamless smartphone integration.",
        price: 199.99,
        stockQuantity: 28,
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        categoryId: electronics.id,
        requiredQuantityForDiscount: 2,
        discountAmount: 30.0,
      },
      {
        name: "Portable Bluetooth Speaker",
        description: "Compact waterproof speaker with powerful 360° sound and 12-hour playtime.",
        price: 49.99,
        stockQuantity: 60,
        imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
        categoryId: electronics.id,
      },
      {
        name: "Premium Cotton T-Shirt",
        description: "100% organic cotton, ultra-soft feel, available in multiple colors.",
        price: 24.99,
        stockQuantity: 120,
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
        categoryId: clothing.id,
        requiredQuantityForDiscount: 5,
        discountAmount: 10.0,
      },
      {
        name: "Denim Jacket Classic",
        description: "Timeless denim jacket with a modern fit. Perfect for layering in any season.",
        price: 89.99,
        stockQuantity: 35,
        imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400",
        categoryId: clothing.id,
      },
      {
        name: "Running Sneakers",
        description: "Lightweight performance sneakers with responsive cushioning and breathable mesh.",
        price: 129.99,
        stockQuantity: 42,
        imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        categoryId: clothing.id,
        requiredQuantityForDiscount: 2,
        discountAmount: 20.0,
      },
      {
        name: "Leather Minimalist Wallet",
        description: "Slim genuine leather wallet with RFID blocking technology.",
        price: 39.99,
        stockQuantity: 80,
        imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400",
        categoryId: accessories.id,
      },
      {
        name: "Aviator Sunglasses",
        description: "Classic aviator style with polarized lenses and UV400 protection.",
        price: 59.99,
        stockQuantity: 55,
        imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400",
        categoryId: accessories.id,
        requiredQuantityForDiscount: 3,
        discountAmount: 12.0,
      },
      {
        name: "Stainless Steel Water Bottle",
        description: "Double-wall insulated bottle keeps drinks cold 24hrs or hot 12hrs.",
        price: 34.99,
        stockQuantity: 95,
        imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
        categoryId: accessories.id,
      },
      {
        name: "Wireless Charging Pad",
        description: "Fast wireless charging for all Qi-enabled devices. Sleek, compact design.",
        price: 29.99,
        stockQuantity: 70,
        imageUrl: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400",
        categoryId: electronics.id,
      },
      {
        name: "Canvas Backpack",
        description: "Durable everyday backpack with laptop compartment and water-resistant coating.",
        price: 69.99,
        stockQuantity: 38,
        imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
        categoryId: accessories.id,
      },
      {
        name: "Hoodie Oversized",
        description: "Cozy oversized hoodie with kangaroo pocket. Perfect for lounging.",
        price: 54.99,
        stockQuantity: 65,
        imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
        categoryId: clothing.id,
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async() => {
    await db.$disconnect();
  });
