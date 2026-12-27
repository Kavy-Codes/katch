import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { sounds } from '../../lib/sounds.js';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  onClick,
  children,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      sounds.playClick();
      onClick?.(e);
    }
  };

  const baseStyles = 'relative inline-flex items-center justify-center font-display font-bold rounded-2xl transition-colors select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-black overflow-hidden group';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-2 gap-1.5',
    md: 'text-sm px-5 py-3 gap-2',
    lg: 'text-base px-7 py-4 gap-2.5',
  }[size];

  const variantStyles = {
    primary: 'bg-brand-orange text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-accent-primary-hover',
    secondary: 'bg-white dark:bg-[#111113] text-[#111113] dark:text-[#F5F5F7] border border-black/12 dark:border-white/15 shadow-sm dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-black/5 dark:hover:bg-[#27272A]',
    ghost: 'bg-transparent text-[#111113] dark:text-[#F5F5F7] border border-black/12 dark:border-white/12 hover:bg-black/5 dark:hover:bg-white/[0.06]',
    danger: 'bg-[#EF4444] text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:brightness-110',
  }[variant];

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.01 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
      disabled={disabled}
      onClick={handleClick}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${widthStyle} ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
};
