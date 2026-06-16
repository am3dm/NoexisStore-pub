"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingCart, Tag } from "lucide-react";
import { useCartStore, Product as CartProduct } from "@/store/cartStore";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  imageUrl: string | null;
  categoryId: string;
  requiredQuantityForDiscount: number | null;
  discountAmount: number | null;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);

  const cartProduct: CartProduct = {
    id: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl ?? "",
    requiredQuantityForDiscount: product.requiredQuantityForDiscount ?? undefined,
    discountAmount: product.discountAmount ?? undefined,
  };

  const hasDiscount =
    product.requiredQuantityForDiscount != null && product.discountAmount != null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-foreground/5 bg-background shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link href={`/product/${product.id}`} className="relative aspect-square overflow-hidden bg-foreground/5">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-foreground/20">
            <ShoppingCart className="h-12 w-12" />
          </div>
        )}
        {hasDiscount && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-white">
            <Tag className="h-3 w-3" />
            Buy {product.requiredQuantityForDiscount}+ save ${product.discountAmount?.toFixed(2)}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/product/${product.id}`} className="flex-1">
          <h3 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-foreground/50 line-clamp-2">
            {product.description}
          </p>
        </Link>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <span className="text-lg font-bold text-foreground">
              ${product.price.toFixed(2)}
            </span>
            {product.stockQuantity < 10 && product.stockQuantity > 0 && (
              <p className="text-[10px] font-medium text-amber-600">
                Only {product.stockQuantity} left
              </p>
            )}
            {product.stockQuantity === 0 && (
              <p className="text-[10px] font-medium text-red-500">Out of stock</p>
            )}
          </div>

          <button
            onClick={() => addToCart(cartProduct)}
            disabled={product.stockQuantity === 0}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white transition-all hover:bg-primary-600 hover:scale-110 disabled:opacity-40 disabled:hover:scale-100"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
