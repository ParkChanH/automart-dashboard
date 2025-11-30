import React from 'react';
import { getOpportunityStatus } from '../../utils/statusUtils';

const BidCandidateRowStatusBadge = ({ 
  errorRate, 
  direction, 
  showIcon = true, 
  size = 'sm',
  className = ''
}) => {
  const status = getOpportunityStatus(errorRate);
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm'
  };
  
  const baseClasses = `inline-flex items-center gap-1 font-medium rounded-full ${sizeClasses[size]} ${status.bgColor} ${status.textColor} ${className}`;
  
  return (
    <span className={baseClasses}>
      {showIcon && (
        <span className="flex-shrink-0">
          {status.icon}
        </span>
      )}
      <span>{status.label}</span>
      {direction && (
        <span className="text-xs opacity-75">
          ({direction === 'over' ? '초과' : '미달'})
        </span>
      )}
    </span>
  );
};

export default BidCandidateRowStatusBadge;
