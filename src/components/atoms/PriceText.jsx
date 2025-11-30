import React from 'react';

const PriceText = ({ price, size = 'lg', className = '', showCurrency = true }) => {
  const formatPrice = (price) => {
    if (!price || price === 0) return showCurrency ? '0원' : '0';
    
    if (price >= 10000) {
      const formatted = `${(price / 10000).toFixed(1)}`;
      return showCurrency ? `${formatted}만원` : formatted;
    }
    const formatted = `${price.toLocaleString('ko-KR')}`;
    return showCurrency ? `${formatted}원` : formatted;
  };

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl font-bold',
    xl: 'text-3xl font-bold'
  };

  const colorClasses = {
    default: 'text-gray-900',
    success: 'text-green-600',
    danger: 'text-red-600',
    muted: 'text-gray-500'
  };

  const finalSize = sizeClasses[size] || sizeClasses.lg;
  const finalColor = colorClasses.default;
  
  return (
    <span className={`${finalSize} ${finalColor} ${className}`}>
      {formatPrice(price)}
    </span>
  );
};

export default PriceText;
