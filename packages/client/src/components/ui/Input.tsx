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
          <label className="text-xs font-semibold uppercase tracking-wider text-brand-ink/70">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-brand-white border-2 border-brand-ink/15 rounded-xl px-4 py-3 text-brand-ink placeholder:text-brand-ink/40 font-sans focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 shadow-sm transition-all ${
            error ? 'border-brand-orange focus:border-brand-orange focus:ring-brand-orange' : ''
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-brand-orange font-semibold">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
