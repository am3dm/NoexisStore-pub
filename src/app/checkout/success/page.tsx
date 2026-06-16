"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, ArrowLeft } from "lucide-react";

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
        dir="rtl"
      >
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-6 text-3xl font-bold text-foreground">
          تم تأكيد طلبك!
        </h1>
        <p className="mt-2 text-foreground/50">
          شكراً لك. سيتم التواصل معك قريباً.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            العودة للرئيسية
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-foreground/10 px-6 py-3 text-sm font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
          >
            <ArrowLeft className="h-4 w-4" />
            السلة
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
