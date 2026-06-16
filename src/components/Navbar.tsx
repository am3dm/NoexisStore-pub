"use client";

import { ShoppingCart, Settings } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useEffect, useState } from "react";

export default function Navbar({ primaryColor = "#EC4899" }: { primaryColor?: string }) {
  const items = useCartStore((s) => s.items);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-foreground/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: primaryColor }}
          >
            <span className="text-sm font-bold text-white">T</span>
          </div>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Tulsa
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-foreground/5"
            aria-label="Admin panel"
          >
            <Settings className="h-5 w-5 text-foreground/60" />
          </Link>
          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-foreground/5"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="h-5 w-5 text-foreground" />
            {mounted && totalQuantity > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
