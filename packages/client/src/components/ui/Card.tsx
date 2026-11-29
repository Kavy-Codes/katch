import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/15 rounded-2xl p-5 shadow-card text-brand-ink dark:text-brand-cream ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
