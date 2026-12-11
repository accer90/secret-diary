import React from 'react';
import { MOODS } from '../../constants/moods';

export function MoodSelector({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select mood">
      {MOODS.map((mood) => {
        const active = value === mood.id;
        return (
          <button
            key={mood.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(mood.id)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
            style={{
              backgroundColor: active ? mood.bg : '#FFFFFF',
              border: `1px solid ${active ? mood.border : 'rgba(244, 184, 200, 0.45)'}`,
              color: active ? mood.text : '#6D5A64',
              boxShadow: active ? '0 2px 10px -2px rgba(217, 121, 154, 0.2)' : 'none',
            }}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: mood.dot }}
            />
            {mood.label}
          </button>
        );
      })}
    </div>
  );
}

export function MoodBadge({ moodId }) {
  const mood = MOODS.find((m) => m.id === moodId) || MOODS[4];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
      style={{
        backgroundColor: mood.bg,
        border: `1px solid ${mood.border}`,
        color: mood.text,
      }}
    >
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: mood.dot }}
      />
      {mood.label}
    </span>
  );
}
