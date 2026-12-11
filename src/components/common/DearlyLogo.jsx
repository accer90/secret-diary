import React from 'react';
import { Link } from 'react-router-dom';

export function DearlyLogo({ to = '/', size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', text: 'text-xl', icon: 18 },
    md: { box: 'w-10 h-10 rounded-2xl', text: 'text-2xl', icon: 21 },
    lg: { box: 'w-12 h-12 rounded-2xl', text: 'text-3xl', icon: 25 },
  };
  const cfg = sizes[size] || sizes.md;

  const content = (
    <span className="inline-flex items-center gap-3 group">
      <span
        className={`${cfg.box} bg-white border border-[#F4B8C8]/70 shadow-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          width={cfg.icon}
          height={cfg.icon}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="3"
            width="16"
            height="18"
            rx="3.5"
            fill="#FFF1F5"
            stroke="#D9799A"
            strokeWidth="1.6"
          />
          <path d="M8.5 3V21" stroke="#F4B8C8" strokeWidth="1.6" />
          <path
            d="M14.6 9.8C13.7 9.8 13.1 10.4 12.8 10.9C12.5 10.4 11.9 9.8 11 9.8C9.9 9.8 9.2 10.7 9.2 11.8C9.2 13.7 11.4 15.1 12.8 16.3C14.2 15.1 16.4 13.7 16.4 11.8C16.4 10.7 15.7 9.8 14.6 9.8Z"
            fill="#D9799A"
          />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={`${cfg.text} font-display font-semibold text-[#40333A] leading-none tracking-tight`}
        >
          Dearly
        </span>
        {showTagline && (
          <span className="text-xs text-[#96838D] mt-1 tracking-wide">
            A little place for everything we never want to forget.
          </span>
        )}
      </span>
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9799A] rounded-2xl">
      {content}
    </Link>
  );
}
