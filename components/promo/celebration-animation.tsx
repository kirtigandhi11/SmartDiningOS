"use client";

import { motion } from "framer-motion";
import { Sparkles, Gift, PartyPopper } from "lucide-react";

interface CelebrationAnimationProps {
  occasion?: string;
  onComplete?: () => void;
}

export function CelebrationAnimation({
  occasion,
  onComplete,
}: CelebrationAnimationProps) {
  const emojis = ["🎉", "🎊", "🎈", "🎁", "✨", "🌟", "💫"];

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center">
      {/* Confetti effect */}
      {emojis.map((emoji, index) => (
        <motion.div
          key={index}
          initial={{
            opacity: 0,
            scale: 0,
            x: 0,
            y: 0,
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0, 1.2, 1, 0.8],
            x: Math.random() * 400 - 200,
            y: Math.random() * 400 - 200,
            rotate: Math.random() * 360,
          }}
          transition={{
            duration: 2,
            delay: index * 0.1,
            ease: "easeOut",
          }}
          className="absolute text-4xl"
          onAnimationComplete={() => {
            if (index === emojis.length - 1) {
              setTimeout(() => onComplete?.(), 500);
            }
          }}
        >
          {emoji}
        </motion.div>
      ))}

      {/* Center message */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 15,
        }}
        className="text-center"
      >
        <motion.div
          animate={{
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 0.5,
            repeat: 3,
          }}
        >
          <PartyPopper className="h-16 w-16 md:h-24 md:w-24 text-yellow-500 mx-auto mb-4" />
        </motion.div>
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg mb-2"
        >
          {occasion || "Special Offer!"}
        </motion.h2>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-lg md:text-xl text-white/90 drop-shadow-md"
        >
          Promo Applied! 🎁
        </motion.p>
      </motion.div>
    </div>
  );
}

