import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Input({ label, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`w-full px-4 py-3 bg-surface border-2 border-beige-dark rounded-xl
          text-text-primary placeholder-text-secondary/50
          focus:outline-none focus:border-blue-medium transition-colors
          ${className}`}
        {...props}
      />
    </div>
  );
}
