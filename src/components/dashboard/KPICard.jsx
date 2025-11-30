import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const KPICard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend, 
  trendValue,
  color = 'blue',
  size = 'default'
}) => {
  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-600',
      gradient: 'from-blue-500 to-blue-600'
    },
    green: {
      bg: 'bg-green-50', 
      border: 'border-green-200',
      text: 'text-green-600',
      gradient: 'from-green-500 to-green-600'
    },
    yellow: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200', 
      text: 'text-yellow-600',
      gradient: 'from-yellow-500 to-yellow-600'
    },
    purple: {
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      text: 'text-purple-600', 
      gradient: 'from-purple-500 to-purple-600'
    }
  };

  const sizeClasses = {
    small: 'p-4',
    default: 'p-6',
    large: 'p-8'
  };

  const colors = colorClasses[color] || colorClasses.blue;
  const sizeClass = sizeClasses[size] || sizeClasses.default;

  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getTrendColor = () => {
    if (trend > 0) return 'text-green-600';
    if (trend < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const formatValue = (val) => {
    if (typeof val === 'number') {
      if (val >= 10000) {
        return `${(val / 10000).toFixed(1)}만`;
      }
      return val.toLocaleString('ko-KR');
    }
    return val;
  };

  return (
    <div className={`
      bg-white rounded-xl border ${colors.border} ${colors.bg} 
      shadow-sm hover:shadow-md transition-shadow duration-200
      ${sizeClass}
    `}>
      {/* 상단 그라데이션 바 */}
      <div className={`h-1 rounded-t-xl bg-gradient-to-r ${colors.gradient} mb-4`}></div>
      
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg ${colors.bg}`}>
          <div className={`w-6 h-6 ${colors.text}`}>
            {icon}
          </div>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>{trendValue || `${Math.abs(trend)}%`}</span>
          </div>
        )}
      </div>

      {/* 내용 */}
      <div className="space-y-2">
        <div className={`text-3xl font-bold text-gray-900 ${size === 'large' ? 'text-4xl' : ''}`}>
          {formatValue(value)}
        </div>
        <div className="text-sm font-medium text-gray-600">
          {title}
        </div>
        {subtitle && (
          <div className="text-xs text-gray-500">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
