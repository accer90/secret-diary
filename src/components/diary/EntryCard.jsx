import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { MoodBadge } from './MoodSelector';

export function EntryCard({ entry, onToggleFavorite, compact = false }) {
  const dateObj = new Date(entry.entryDate);
  const formattedDate = dateObj.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = dateObj.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  const excerpt =
    entry.plainText && entry.plainText.length > 0
      ? entry.plainText
      : 'An open page waiting for your words...';

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="dearly-card p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#D9799A]/60 transition-colors"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <MoodBadge moodId={entry.mood} />
            <span className="text-xs text-[#96838D]">
              {formattedDate} • {formattedTime}
            </span>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(entry.id);
              }}
              aria-label={
                entry.isFavorite ? 'Remove from favorites' : 'Mark as favorite'
              }
              className="p-1.5 rounded-full hover:bg-[#FFF1F5] transition-colors cursor-pointer shrink-0"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  entry.isFavorite
                    ? 'fill-[#D9799A] text-[#D9799A]'
                    : 'text-[#B8A5AF] hover:text-[#D9799A]'
                }`}
              />
            </button>
          )}
        </div>

        <Link to={`/app/entry/${entry.id}`} className="block group space-y-1.5">
          <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#40333A] group-hover:text-[#D9799A] transition-colors line-clamp-1">
            {entry.title || 'Untitled Note'}
          </h3>
          <p
            className={`text-sm text-[#7A6771] leading-relaxed ${
              compact ? 'line-clamp-2' : 'line-clamp-3'
            }`}
          >
            {excerpt}
          </p>
        </Link>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-[#F4B8C8]/20">
        <Link
          to={`/app/entry/${entry.id}`}
          className="text-xs font-semibold text-[#D9799A] hover:text-[#B4466B] transition-colors"
        >
          Read page →
        </Link>
        <span className="text-[11px] text-[#96838D]">
          {entry.plainText ? `${entry.plainText.split(/\s+/).filter(Boolean).length} words` : '0 words'}
        </span>
      </div>
    </motion.article>
  );
}
