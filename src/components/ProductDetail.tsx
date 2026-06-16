"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingCart, ArrowLeft, Tag, Package, Check } from "lucide-react";
import { useState } from "react";
import { useCartStore, Product as CartProduct } from "@/store/cartStore";

interface ProductData {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  imageUrl: string | null;
  categoryId: string;
  requiredQuantityForDiscount: number | null;
  discountAmount: number | null;
  category: {
    id: string;
    name: string;
    imageUrl: string;
  };
}

export default function ProductDetail({ product }: { product: ProductData }) {
  const addToCart = useCartStore((state) => state.addToCart);
  const items = useCartStore((state) => state.items);
  const [added, setAdded] = useState(false);

  const cartProduct: CartProduct = {
    id: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl ?? "",
    requiredQuantityForDiscount: product.requiredQuantityForDiscount ?? undefined,
    discountAmount: product.discountAmount ?? undefined,
  };

  const cartItem = items.find((item) => item.product.id === product.id);
  const inCartQty = cartItem?.quantity ?? 0;

  const hasDiscount =
    product.requiredQuantityForDiscount != null && product.discountAmount != null;

  const handleAddToCart = () => {
    addToCart(cartProduct);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-foreground/50 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square overflow-hidden rounded-2xl bg-foreground/5"
        >
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-foreground/20">
              <Package className="h-20 w-20" />
            </div>
          )}
          {hasDiscount && (
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white">
              <Tag className="h-3.5 w-3.5" />
              Buy {product.requiredQuantityForDiscount}+ — save ${product.discountAmount?.toFixed(2)}
            </div>
          )}
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <span className="text-sm font-medium text-primary">{product.category.name}</span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">
              ${product.price.toFixed(2)}
            </span>
          </div>

          <p className="mt-6 leading-relaxed text-foreground/60">
            {product.description ?? "No description available."}
          </p>

          {/* Stock status */}
          <div className="mt-6 flex items-center gap-2">
            {product.stockQuantity > 0 ? (
              <>
                <Check className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-600">
                  In Stock ({product.stockQuantity} available)
                </span>
              </>
            ) : (
              <span className="text-sm text-red-500">Out of Stock</span>
            )}
          </div>

          {/* Discount info */}
          {hasDiscount && (
            <div className="mt-4 rounded-xl border border-primary/20 bg-primary-50 p-4">
              <p className="text-sm font-medium text-primary">
                🎉 Volume Discount: Buy {product.requiredQuantityForDiscount} or more and save ${product.discountAmount?.toFixed(2)} on your total!
              </p>
            </div>
          )}

          {/* In cart info */}
          {inCartQty > 0 && (
            <div className="mt-4 rounded-xl border border-foreground/10 bg-foreground/5 p-3">
              <p className="text-sm text-foreground/70">
                🛒 You have <span className="font-semibold">{inCartQty}</span> in your cart
              </p>
            </div>
          )}

          {/* Add to cart */}
          <div className="mt-8 flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all ${
                added
                  ? "bg-green-500 text-white"
                  : "bg-primary text-white hover:bg-primary-600"
              } disabled:opacity-40`}
            >
              {added ? (
                <>
                  <Check className="h-5 w-5" />
                  Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5" />
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
