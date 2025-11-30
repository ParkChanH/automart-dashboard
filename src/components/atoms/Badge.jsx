import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const Badge = ({ 
  children, 
  variant = 'default', 
  size = 'md',
  icon = null,
  className = '' 
}) => {
  const baseClasses = "inline-flex items-center gap-1 font-medium rounded-full";
  
  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-2.5 py-1.5 text-sm",
    lg: "px-3 py-2 text-base"
  };

  const variantClasses = {
    // 상태 배지
    success: "bg-green-100 text-green-700",
    warning: "bg-yellow-100 text-yellow-700", 
    danger: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700",
    default: "bg-gray-100 text-gray-700",
    
    // 가격 상태
    'low-price': "bg-green-100 text-green-700",
    'normal-price': "bg-gray-100 text-gray-700", 
    'high-price': "bg-red-100 text-red-700",
    
    // 경쟁률
    'low-competition': "bg-green-100 text-green-700",
    'medium-competition': "bg-yellow-100 text-yellow-700",
    'high-competition': "bg-red-100 text-red-700"
  };

  const finalSize = sizeClasses[size] || sizeClasses.md;
  const finalVariant = variantClasses[variant] || variantClasses.default;

  const getIcon = () => {
    if (icon === 'trending-up') return <TrendingUp className="w-3 h-3" />;
    if (icon === 'trending-down') return <TrendingDown className="w-3 h-3" />;
    if (icon === 'minus') return <Minus className="w-3 h-3" />;
    return null;
  };

  return (
    <span className={`${baseClasses} ${finalSize} ${finalVariant} ${className}`}>
      {getIcon()}
      {children}
    </span>
  );
};

export default Badge;
