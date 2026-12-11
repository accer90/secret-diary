import React from 'react';
import { evaluatePasswordStrength } from '../../services/crypto';

export function PasswordStrength({ password }) {
  const result = evaluatePasswordStrength(password);
  const bars = [1, 2, 3, 4];

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#96838D]">Password strength</span>
        <span className="font-medium text-[#40333A]">{result.label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {bars.map((bar) => (
          <div
            key={bar}
            className="h-1.5 rounded-full transition-colors duration-300"
            style={{
              backgroundColor:
                result.score >= bar ? result.color : '#F4E8ED',
            }}
          />
        ))}
      </div>
      <p className="text-xs text-[#96838D] leading-relaxed">{result.hint}</p>
    </div>
  );
}
