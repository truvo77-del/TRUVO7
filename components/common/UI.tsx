

import React from 'react';
import { XIcon } from './Icons';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div className={`bg-white p-4 rounded-2xl shadow-subtle card-hover ${className}`} {...props}>
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'social' | 'action';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseClasses = 'font-semibold rounded-xl focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transform active:scale-[0.98]';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-medium shadow-green-300/60 hover:shadow-lifted hover:-translate-y-px focus:ring-brand-primary/30',
    secondary: 'bg-brand-secondary text-white hover:bg-blue-600 focus:ring-brand-secondary/30 shadow-medium shadow-blue-200/60 hover:shadow-lifted hover:-translate-y-px',
    ghost: 'bg-gray-100/60 text-medium-text hover:bg-gray-200/80 focus:ring-gray-400/30',
    social: 'bg-white text-medium-text hover:bg-gray-50 border border-gray-200 w-full hover:-translate-y-px focus:ring-gray-400/30',
    action: 'bg-gradient-to-r from-brand-primary to-truvo-blue text-white shadow-lifted shadow-green-300/60 hover:shadow-2xl hover:-translate-y-px focus:ring-brand-primary/30 animate-buttonGlow',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5',
    lg: 'px-8 py-3.5 text-lg font-bold',
  };

  return (
    <button className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

interface ProgressBarProps {
    progress: number;
    className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, className = '' }) => {
    const safeProgress = Math.max(0, Math.min(100, progress));
    return (
        <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
            <div 
                className="bg-gradient-to-r from-brand-primary to-brand-secondary h-2 rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${safeProgress}%` }}
            ></div>
        </div>
    );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: React.ReactNode;
    endIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, id, icon, endIcon, ...props }, ref) => {
    return (
        <div className="w-full">
            <label htmlFor={id} className="block text-sm font-medium text-medium-text mb-1.5">{label}</label>
            <div className="relative">
                {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">{icon}</div>}
                <input 
                    id={id}
                    ref={ref}
                    className={`w-full px-4 py-3 bg-gray-100/70 border-2 border-transparent rounded-xl focus:ring-4 focus:ring-brand-primary/20 focus:bg-white focus:border-brand-primary/30 outline-none ${icon ? 'pl-10' : ''} ${endIcon ? 'pr-10' : ''}`}
                    {...props} 
                />
                {endIcon && <div className="absolute inset-y-0 right-0 pr-3 flex items-center">{endIcon}</div>}
            </div>
        </div>
    );
});
Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ label, id, children, ...props }) => {
    return (
        <div className="w-full">
            <label htmlFor={id} className="block text-sm font-medium text-medium-text mb-1.5">{label}</label>
            <select
                id={id}
                className="w-full px-4 py-3 bg-gray-100/70 border-2 border-transparent rounded-xl focus:ring-4 focus:ring-brand-primary/20 focus:bg-white focus:border-brand-primary/30 outline-none appearance-none"
                style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em'}}
                {...props}
            >
                {children}
            </select>
        </div>
    );
};


export const Modal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    title: string; 
    children: React.ReactNode;
    size?: 'md' | 'lg';
}> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  
  const sizeClasses = {
      md: 'max-w-md',
      lg: 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-end sm:items-center z-50 animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className={`bg-light-bg rounded-t-3xl sm:rounded-2xl shadow-lifted w-full ${sizeClasses[size]} p-6 relative overflow-hidden animate-slideInUp`} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 text-gray-500 hover:text-gray-800 hover:bg-gray-200" aria-label="Close modal">
          <XIcon className="w-5 h-5" />
        </button>
        <h2 id="modal-title" className="text-xl font-bold text-dark-text mb-4 pr-8">{title}</h2>
        {children}
      </div>
    </div>
  );
};
