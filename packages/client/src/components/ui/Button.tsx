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

  const baseStyles = 'relative inline-flex items-center justify-center font-display font-extrabold rounded-2xl transition-all select-none focus:outline-none focus:ring-2 focus:ring-brand-orange active:translate-y-1 overflow-hidden group';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-2 gap-1.5',
    md: 'text-sm px-5 py-3 gap-2',
    lg: 'text-base px-7 py-4 gap-2.5',
  }[size];

  const variantStyles = {
    primary: 'bg-brand-orange text-white shadow-[0_5px_0_#BF3716,0_10px_20px_rgba(255,97,61,0.25)] active:shadow-[0_1px_0_#BF3716] hover:bg-accent-primary-hover',
    secondary: 'bg-brand-blue text-white shadow-[0_5px_0_#2A42CE,0_10px_20px_rgba(64,92,255,0.25)] active:shadow-[0_1px_0_#2A42CE] hover:brightness-105',
    ghost: 'bg-white text-brand-ink border-2 border-border-default shadow-[0_4px_0_#E5D5C0] hover:bg-brand-cream/60 active:shadow-none active:translate-y-1',
    danger: 'bg-brand-orange text-white shadow-[0_5px_0_#BF3716] active:shadow-[0_1px_0_#BF3716]',
  }[variant];

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      disabled={disabled}
      onClick={handleClick}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${widthStyle} ${disabled ? 'opacity-40 cursor-not-allowed shadow-none active:translate-y-0' : ''} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
};
