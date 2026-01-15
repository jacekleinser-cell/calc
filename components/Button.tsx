
import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'number' | 'operator' | 'action' | 'equal';
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'number', className = '' }) => {
  const baseStyles = "h-16 md:h-20 flex items-center justify-center text-xl md:text-2xl font-semibold rounded-2xl transition-all duration-200 active:scale-95 select-none";
  
  const variants = {
    number: "bg-slate-800 text-slate-100 hover:bg-slate-700",
    operator: "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/20",
    action: "bg-slate-700 text-indigo-300 hover:bg-slate-600",
    equal: "bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 col-span-1"
  };

  return (
    <button 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {label}
    </button>
  );
};

export default Button;
