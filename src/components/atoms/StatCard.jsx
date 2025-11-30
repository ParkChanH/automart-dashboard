import React from 'react';
import { DollarSign, Target, TrendingUp, Users, Car, Clock, AlertCircle } from 'lucide-react';

const StatCard = ({ 
  title, 
  value, 
  subtitle,
  variant = 'default',
  icon = null,
  size = 'md',
  className = '' 
}) => {
  const baseClasses = "border rounded-lg p-4";
  
  const sizeClasses = {
    sm: "p-3",
    md: "p-4", 
    lg: "p-6"
  };

  const variantClasses = {
    default: "bg-white border-gray-200",
    blue: "bg-blue-50 border-blue-200",
    green: "bg-green-50 border-green-200",
    purple: "bg-purple-50 border-purple-200",
    orange: "bg-orange-50 border-orange-200",
    red: "bg-red-50 border-red-200"
  };

  const iconColors = {
    default: "text-gray-600",
    blue: "text-blue-600",
    green: "text-green-600", 
    purple: "text-purple-600",
    orange: "text-orange-600",
    red: "text-red-600"
  };

  const finalSize = sizeClasses[size] || sizeClasses.md;
  const finalVariant = variantClasses[variant] || variantClasses.default;
  const finalIconColor = iconColors[variant] || iconColors.default;

  const getIcon = () => {
    const IconComponent = icon;
    if (!IconComponent) return null;
    
    return (
      <IconComponent className={`w-4 h-4 ${finalIconColor}`} />
    );
  };

  return (
    <div className={`${baseClasses} ${finalSize} ${finalVariant} ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        {getIcon()}
        <span className={`text-sm font-medium ${finalIconColor}`}>
          {title}
        </span>
      </div>
      
      <div className="text-2xl font-bold text-gray-900 mb-1">
        {value}
      </div>
      
      {subtitle && (
        <div className="text-xs text-gray-500">
          {subtitle}
        </div>
      )}
    </div>
  );
};

// 미리 정의된 아이콘 매핑
StatCard.Icons = {
  DollarSign,
  Target,
  TrendingUp,
  Users,
  Car,
  Clock,
  AlertCircle
};

export default StatCard;
