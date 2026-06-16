"use client";

import { motion } from "framer-motion";

export default function BackgroundGradient() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            "radial-gradient(ellipse at 20% 50%, rgba(236,72,153,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.05) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(244,244,245,0.8) 0%, transparent 60%)",
            "radial-gradient(ellipse at 60% 30%, rgba(236,72,153,0.06) 0%, transparent 50%), radial-gradient(ellipse at 30% 70%, rgba(236,72,153,0.1) 0%, transparent 50%), radial-gradient(ellipse at 70% 60%, rgba(244,244,245,0.9) 0%, transparent 60%)",
            "radial-gradient(ellipse at 40% 60%, rgba(236,72,153,0.1) 0%, transparent 50%), radial-gradient(ellipse at 70% 40%, rgba(236,72,153,0.04) 0%, transparent 50%), radial-gradient(ellipse at 20% 30%, rgba(244,244,245,0.85) 0%, transparent 60%)",
            "radial-gradient(ellipse at 20% 50%, rgba(236,72,153,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.05) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(244,244,245,0.8) 0%, transparent 60%)",
          ],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ width: "100%", height: "100%" }}
      />
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            "radial-gradient(ellipse at 80% 80%, rgba(236,72,153,0.06) 0%, transparent 40%), radial-gradient(ellipse at 10% 10%, rgba(250,250,250,0.9) 0%, transparent 50%)",
            "radial-gradient(ellipse at 20% 20%, rgba(236,72,153,0.04) 0%, transparent 40%), radial-gradient(ellipse at 90% 90%, rgba(250,250,250,0.95) 0%, transparent 50%)",
            "radial-gradient(ellipse at 60% 10%, rgba(236,72,153,0.08) 0%, transparent 40%), radial-gradient(ellipse at 40% 90%, rgba(250,250,250,0.85) 0%, transparent 50%)",
            "radial-gradient(ellipse at 80% 80%, rgba(236,72,153,0.06) 0%, transparent 40%), radial-gradient(ellipse at 10% 10%, rgba(250,250,250,0.9) 0%, transparent 50%)",
          ],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
