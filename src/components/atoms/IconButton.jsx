import React from 'react';
import { X, Star, Copy, ExternalLink, Calculator, Heart, Share2 } from 'lucide-react';

const IconButton = ({ 
  icon, 
  variant = 'default',
  size = 'md',
  onClick,
  tooltip = '',
  disabled = false,
  className = '',
  ...props 
}) => {
  const baseClasses = "flex items-center justify-center rounded-lg transition-all duration-200";
  
  const sizeClasses = {
    sm: "p-1.5",
    md: "p-2", 
    lg: "p-3"
  };

  const variantClasses = {
    default: "text-gray-500 hover:text-gray-700 hover:bg-gray-100",
    primary: "text-blue-600 hover:text-blue-700 hover:bg-blue-50",
    success: "text-green-600 hover:text-green-700 hover:bg-green-50",
    danger: "text-red-600 hover:text-red-700 hover:bg-red-50",
    warning: "text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50",
    border: "border border-gray-300 text-gray-600 hover:bg-gray-50"
  };

  const disabledClasses = disabled 
    ? "opacity-50 cursor-not-allowed hover:bg-transparent hover:text-current"
    : "";

  const finalSize = sizeClasses[size] || sizeClasses.md;
  const finalVariant = variantClasses[variant] || variantClasses.default;

  const getIcon = () => {
    const IconComponent = icon;
    if (!IconComponent) return null;
    
    const iconSizes = {
      sm: "w-4 h-4",
      md: "w-5 h-5", 
      lg: "w-6 h-6"
    };

    return (
      <IconComponent className={`${iconSizes[size] || iconSizes.md}`} />
    );
  };

  const handleClick = (e) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const button = (
    <button
      className={`${baseClasses} ${finalSize} ${finalVariant} ${disabledClasses} ${className}`}
      onClick={handleClick}
      disabled={disabled}
      title={tooltip}
      {...props}
    >
      {getIcon()}
    </button>
  );

  return button;
};

// 미리 정의된 아이콘 매핑
IconButton.Icons = {
  X,
  Star,
  Copy,
  ExternalLink,
  Calculator,
  Heart,
  Share2
};

export default IconButton;
