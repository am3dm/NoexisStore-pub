"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const total = getTotal();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-foreground/15" />
        <h2 className="mt-6 text-2xl font-bold text-foreground">Your cart is empty</h2>
        <p className="mt-2 text-foreground/50">
          Looks like you haven&apos;t added anything yet.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
          <p className="text-sm text-foreground/50">{items.length} item{items.length > 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={clearCart}
          className="text-sm text-red-500 hover:text-red-600 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence mode="popLayout">
            {items.map((item) => {
              const hasDiscount =
                item.product.requiredQuantityForDiscount != null &&
                item.product.discountAmount != null &&
                item.quantity >= item.product.requiredQuantityForDiscount;

              const subtotal = item.product.price * item.quantity;
              const discountedSubtotal = hasDiscount
                ? subtotal - (item.product.discountAmount ?? 0)
                : subtotal;

              return (
                <motion.div
                  key={item.product.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex gap-4 rounded-xl border border-foreground/5 bg-background p-4 shadow-sm"
                >
                  <Link
                    href={`/product/${item.product.id}`}
                    className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-foreground/5"
                  >
                    {item.product.imageUrl ? (
                      <Image
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-foreground/20">
                        <ShoppingBag className="h-8 w-8" />
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/product/${item.product.id}`}
                        className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-foreground/50">
                        ${item.product.price.toFixed(2)} each
                      </p>
                      {hasDiscount && (
                        <p className="mt-0.5 text-xs font-medium text-primary">
                          🎉 Discount applied! -${item.product.discountAmount?.toFixed(2)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-foreground/10 text-foreground/60 transition-colors hover:border-foreground/20 hover:text-foreground"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-foreground/10 text-foreground/60 transition-colors hover:border-foreground/20 hover:text-foreground"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-foreground">
                          ${discountedSubtotal.toFixed(2)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-foreground/40 line-through">
                            ${subtotal.toFixed(2)}
                          </span>
                        )}
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground/30 transition-colors hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-xl border border-foreground/5 bg-background p-6 shadow-sm">
          <h3 className="text-lg font-bold text-foreground">Order Summary</h3>
          <div className="mt-4 space-y-2">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-foreground/60">
                  {item.product.name} × {item.quantity}
                </span>
                <span className="text-foreground/80">
                  {(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="my-4 border-t border-foreground/5" />
          <div className="flex justify-between text-lg font-bold">
            <span className="text-foreground">Total</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            Proceed to Checkout
          </Link>
          <Link
            href="/"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-foreground/10 py-3 text-sm font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
