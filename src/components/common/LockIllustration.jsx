import React from 'react';
import { motion } from 'framer-motion';

export function LockIllustration({ unlocked = false }) {
  return (
    <div className="relative flex items-center justify-center w-20 h-20 mx-auto">
      <div
        className="absolute inset-0 rounded-full blur-md transition-colors duration-500"
        style={{
          background: unlocked
            ? 'radial-gradient(circle, rgba(217,121,154,0.28) 0%, rgba(252,228,236,0) 70%)'
            : 'radial-gradient(circle, rgba(244,184,200,0.35) 0%, rgba(252,228,236,0) 70%)',
        }}
      />
      <div className="relative w-16 h-16 rounded-2xl bg-[#FFF1F5] border border-[#F4B8C8]/80 flex items-center justify-center shadow-xs">
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <motion.path
            d="M12 16V12.5C12 9.18629 14.6863 6.5 18 6.5C21.3137 6.5 24 9.18629 24 12.5V16"
            stroke="#D9799A"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={
              unlocked
                ? { y: -3, rotate: -14, originX: '12px', originY: '16px' }
                : { y: 0, rotate: 0 }
            }
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
          <rect
            x="9"
            y="15.5"
            width="18"
            height="14"
            rx="4"
            fill="#FFFFFF"
            stroke="#D9799A"
            strokeWidth="2"
          />
          <path
            d="M19.4 20.6C18.8 20.6 18.3 21 18 21.4C17.7 21 17.2 20.6 16.6 20.6C15.8 20.6 15.2 21.2 15.2 22.1C15.2 23.5 17 24.5 18 25.4C19 24.5 20.8 23.5 20.8 22.1C20.8 21.2 20.2 20.6 19.4 20.6Z"
            fill="#F4B8C8"
          />
        </svg>
      </div>
    </div>
  );
}
