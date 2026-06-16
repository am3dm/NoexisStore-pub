"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Loader2,
  Phone,
  User,
  MapPin,
  ShoppingBag,
  ShieldCheck,
  AlertCircle,
  PartyPopper,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { checkoutAction } from "@/server/checkout";

const IRAQI_PHONE_REGEX = /^07\d{9}$/;

export default function CheckoutForm() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [whatsappConfirmed, setWhatsappConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const total = getTotal();

  const phoneValid = IRAQI_PHONE_REGEX.test(phone);
  const phoneTouched = phone.length > 0;
  const canSubmit =
    name.trim().length > 0 &&
    phoneValid &&
    address.trim().length > 0 &&
    whatsappConfirmed &&
    items.length > 0 &&
    !loading;

  useEffect(() => {
    if (items.length === 0 && !success && !loading) {
      router.push("/cart");
    }
  }, [items.length, success, loading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError("");

    try {
      const result = await checkoutAction({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerAddress: address.trim(),
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      setOrderId(result.orderId);
      clearCart();
      setSuccess(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mx-auto max-w-lg px-6 py-16 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100"
        >
          <PartyPopper className="h-10 w-10 text-green-600" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-3xl font-bold text-foreground"
        >
          تم تأكيد طلبك! 🎉
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-3 text-foreground/60"
        >
          شكراً لك، {name}. سيتم التواصل معك قريباً عبر واتساب لتأكيد الطلب.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-foreground/5 px-5 py-3"
        >
          <span className="text-sm text-foreground/50">رقم الطلب:</span>
          <span className="font-mono text-sm font-bold text-foreground">
            {orderId.slice(0, 8)}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8"
        >
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            العودة للرئيسية
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-5"
      dir="rtl"
    >
      {/* Name */}
      <div>
        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground/70">
          <User className="h-4 w-4" />
          الاسم الكامل <span className="text-primary">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="أدخل اسمك الكامل"
          className="w-full rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
          required
        />
      </div>

      {/* Phone */}
      <div>
        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground/70">
          <Phone className="h-4 w-4" />
          رقم الهاتف (عراقي) <span className="text-primary">*</span>
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => {
            const val = e.target.value.replace(/[^\d]/g, "");
            setPhone(val);
          }}
          placeholder="07XXXXXXXXX"
          maxLength={11}
          className={`w-full rounded-xl border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:ring-2 ${
            phoneTouched && !phoneValid
              ? "border-red-300 focus:border-red-400 focus:ring-red-100"
              : "border-foreground/10 focus:border-primary focus:ring-primary/10"
          }`}
          required
          dir="ltr"
        />
        <AnimatePresence>
          {phoneTouched && !phoneValid && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500"
            >
              <AlertCircle className="h-3 w-3" />
              رقم الهاتف يجب أن يبدأ بـ 07 متبوعاً بـ 9 أرقام
            </motion.p>
          )}
        </AnimatePresence>
        {phoneValid && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-1.5 flex items-center gap-1.5 text-xs text-green-600"
          >
            <Check className="h-3 w-3" />
            رقم صحيح
          </motion.p>
        )}
      </div>

      {/* Address */}
      <div>
        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground/70">
          <MapPin className="h-4 w-4" />
          العنوان <span className="text-primary">*</span>
        </label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="المدينة، الحي، أقرب نقطة دالة..."
          rows={2}
          className="w-full resize-none rounded-xl border border-foreground/10 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/10"
          required
        />
      </div>

      {/* WhatsApp Confirmation Checkbox */}
      <div className="rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <div className="pt-0.5">
            <input
              type="checkbox"
              checked={whatsappConfirmed}
              onChange={(e) => setWhatsappConfirmed(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                whatsappConfirmed
                  ? "border-primary bg-primary"
                  : "border-foreground/20 bg-background"
              }`}
            >
              {whatsappConfirmed && <Check className="h-3 w-3 text-white" />}
            </div>
          </div>
          <span className="text-sm leading-relaxed text-foreground/70">
            أقر بأن هذا الرقم مرتبط بحساب واتساب نشط لتأكيد الطلب
          </span>
        </label>
      </div>

      {/* Order Summary */}
      <div className="rounded-xl border border-foreground/5 bg-foreground/[0.02] p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground/70">
          <ShoppingBag className="h-4 w-4" />
          ملخص الطلب
        </h3>
        <div className="space-y-2">
          {items.map((item) => {
            const hasDiscount =
              item.product.requiredQuantityForDiscount != null &&
              item.product.discountAmount != null &&
              item.quantity >= item.product.requiredQuantityForDiscount;
            const subtotal = item.product.price * item.quantity;
            const finalSubtotal = hasDiscount
              ? subtotal - (item.product.discountAmount ?? 0)
              : subtotal;

            return (
              <div
                key={item.product.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-foreground/60">
                  {item.product.name} × {item.quantity}
                </span>
                <div className="flex items-center gap-2">
                  {hasDiscount && (
                    <span className="text-xs text-foreground/30 line-through">
                      ${subtotal.toFixed(2)}
                    </span>
                  )}
                  <span className="font-medium text-foreground">
                    ${finalSubtotal.toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-foreground/5 pt-3">
          <span className="text-base font-bold text-foreground">الإجمالي</span>
          <span className="text-lg font-bold text-primary">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-sm font-bold text-white transition-all hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            جاري إرسال الطلب...
          </>
        ) : (
          <>
            <ShieldCheck className="h-5 w-5" />
            تأكيد الطلب
          </>
        )}
      </button>
    </motion.form>
  );
}
