import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={loading ? undefined : onCancel}
            className="fixed inset-0 bg-[#40333A]/25 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md dearly-card p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              aria-label="Close modal"
              className="absolute right-4 top-4 p-2 rounded-full text-[#96838D] hover:bg-[#FFF1F5] hover:text-[#40333A] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-2xl font-display font-semibold text-[#40333A] pr-8">
              {title}
            </h3>
            {description && (
              <p className="mt-2 text-sm text-[#96838D] leading-relaxed">
                {description}
              </p>
            )}

            {children && <div className="mt-4">{children}</div>}

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#40333A] bg-[#FFF1F5] hover:bg-[#FCE4EC] transition-colors cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={`px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all cursor-pointer disabled:opacity-60 ${
                  destructive
                    ? 'bg-[#B94A6C] hover:bg-[#A13B5A]'
                    : 'bg-[#D9799A] hover:bg-[#C86387]'
                }`}
              >
                {loading ? 'Working...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
