import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter your secret password',
  autoComplete = 'current-password',
  autoFocus = false,
  disabled = false,
  error = '',
  name,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#40333A]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          name={name || id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          className={`w-full rounded-2xl bg-white px-4 py-3 pr-12 text-sm text-[#40333A] placeholder-[#B8A5AF] border transition-all focus:outline-none focus:ring-2 ${
            error
              ? 'border-[#D9799A] focus:ring-[#F4B8C8]/70 bg-[#FFF8FA]'
              : 'border-[#F4B8C8]/60 focus:border-[#D9799A] focus:ring-[#FCE4EC]'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-[#96838D] hover:text-[#D9799A] hover:bg-[#FFF1F5] transition-colors cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && (
        <p className="text-xs text-[#B4466B] font-medium pl-1">{error}</p>
      )}
    </div>
  );
}
