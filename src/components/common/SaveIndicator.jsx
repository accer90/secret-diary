import React from 'react';
import { Check, Loader2, AlertCircle } from 'lucide-react';
import { useVault } from '../../context/VaultContext';

export function SaveIndicator() {
  const { saveStatus, retryLastSave } = useVault();

  if (saveStatus === 'idle') {
    return null;
  }

  if (saveStatus === 'saving') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FFF1F5] text-[#96838D] border border-[#F4B8C8]/40"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D9799A]" />
        Saving...
      </span>
    );
  }

  if (saveStatus === 'error') {
    return (
      <button
        type="button"
        onClick={retryLastSave}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FDF1F2] text-[#A53D65] border border-[#E9AEB6] hover:bg-[#FCE4EC] transition-colors cursor-pointer"
      >
        <AlertCircle className="w-3.5 h-3.5" />
        Unable to save — retry
      </button>
    );
  }

  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white text-[#6D5A64] border border-[#F4B8C8]/50"
    >
      <Check className="w-3.5 h-3.5 text-[#D9799A]" />
      All changes saved
    </span>
  );
}
