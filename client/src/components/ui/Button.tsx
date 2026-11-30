import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const btnVariants = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover focus-visible:ring-primary',
  secondary:
    'bg-secondary text-secondary-foreground hover:bg-neutral-200 active:bg-neutral-200 focus-visible:ring-primary',
  ghost: 'bg-transparent text-neutral-700 hover:bg-neutral-100 active:bg-neutral-100 focus-visible:ring-primary',
  danger: 'bg-danger text-primary-foreground hover:opacity-90 active:opacity-80 focus-visible:ring-danger',
  outline: 'border border-neutral-300 bg-transparent text-foreground hover:bg-neutral-50 focus-visible:ring-primary',
};

const btnSizes = {
  sm: 'text-xs px-2 py-1 gap-1',
  md: 'text-sm px-3 py-2 gap-2',
  lg: 'text-base px-4 py-3 gap-2',
};

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  title?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: boolean | 'true' | 'false' | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  title,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
  'aria-expanded': ariaExpanded,
  'aria-haspopup': ariaHaspopup,
  children,
  onClick,
  type = 'button',
}) => {
  return (
    <button
      type={type}
      title={title}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHaspopup}
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
        btnVariants[variant],
        btnSizes[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <Loader2 className="animate-spin" size={16} />}
      {children}
    </button>
  );
};
