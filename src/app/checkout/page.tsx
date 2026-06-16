"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CheckoutForm from "@/components/CheckoutForm";

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm text-foreground/50 transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        العودة للسلة
      </Link>

      <div className="rounded-2xl border border-foreground/5 bg-background p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-foreground" dir="rtl">
          إتمام الطلب
        </h1>
        <p className="mt-1 text-sm text-foreground/50" dir="rtl">
          أدخل بياناتك لتأكيد الطلب
        </p>

        <div className="mt-6">
          <CheckoutForm />
        </div>
      </div>
    </div>
  );
}
