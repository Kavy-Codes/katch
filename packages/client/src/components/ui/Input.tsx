import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70 dark:text-[#98989D]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-brand-white dark:bg-[#111113] border border-black/15 dark:border-white/15 rounded-xl px-4 py-3 text-brand-ink dark:text-[#F5F5F7] placeholder:text-brand-ink/40 dark:placeholder:text-[#636366] font-sans focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-colors ${
            error ? 'border-[#FF453A] focus:border-[#FF453A] focus:ring-[#FF453A]/20' : ''
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-[#FF453A] font-semibold">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
