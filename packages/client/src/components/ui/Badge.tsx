import React from 'react';

export interface BadgeProps {
  variant?: 'default' | 'gold' | 'success' | 'danger';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', children, className = '' }) => {
  const variantStyles = {
    default: 'bg-brand-cream text-brand-ink/75 border-brand-ink/15',
    gold: 'bg-brand-yellow/30 text-brand-ink border-brand-yellow/70',
    success: 'bg-brand-lime/30 text-brand-ink border-brand-lime/80',
    danger: 'bg-brand-orange/15 text-brand-orange border-brand-orange/40',
  }[variant];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variantStyles} ${className}`}
    >
      {children}
    </span>
  );
};
