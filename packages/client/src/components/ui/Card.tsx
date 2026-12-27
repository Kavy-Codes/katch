import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-brand-white dark:bg-[#111113] border border-black/10 dark:border-white/12 rounded-2xl p-5 shadow-card text-brand-ink dark:text-[#F5F5F7] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
