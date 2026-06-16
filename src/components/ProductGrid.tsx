"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";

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

interface Category {
  id: string;
  name: string;
  imageUrl: string;
  _count: { products: number };
}

interface ProductGridProps {
  initialProducts: Product[];
  initialCategories: Category[];
}

export default function ProductGrid({ initialProducts, initialCategories }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredProducts =
    selectedCategory === "all"
      ? initialProducts
      : initialProducts.filter((p) => p.categoryId === selectedCategory);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Our Products
        </h2>
        <p className="mt-2 text-foreground/50">
          Discover our curated collection
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
            selectedCategory === "all"
              ? "bg-primary text-white shadow-md"
              : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
          }`}
        >
          All
        </button>
        {initialCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? "bg-primary text-white shadow-md"
                : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
            }`}
          >
            {cat.name}
            <span className="ml-1.5 text-xs opacity-70">({cat._count.products})</span>
          </button>
        ))}
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </motion.div>

      {filteredProducts.length === 0 && (
        <div className="py-20 text-center text-foreground/40">
          <p className="text-lg">No products found in this category.</p>
        </div>
      )}
    </section>
  );
}
