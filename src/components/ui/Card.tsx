import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', padding = 'md', hover = false, className = '', ...props }, ref) => {
    const variantClass =
      variant === 'glass'
        ? 'bg-white/80 backdrop-blur-xl'
        : variant === 'elevated'
          ? 'bg-white shadow-xl'
          : 'bg-white';

    const paddingClass =
      padding === 'none' ? '' : padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-8' : 'p-6';

    return (
      <div
        ref={ref}
        className={`rounded-2xl border border-slate-200/70 ${variantClass} ${paddingClass} ${
          hover ? 'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
