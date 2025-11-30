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
    sm: 'px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
    md: 'px-2 py-1 text-sm font-medium whitespace-nowrap'
  };
  
  const baseClasses = `inline-flex items-center gap-1 rounded-md ${sizeClasses[size]} ${status.bgColor} ${status.textColor} ${className}`;
  
  return (
    <span className={baseClasses}>
      {showIcon && (
        <span className="flex-shrink-0 text-xs leading-none">
          {status.icon}
        </span>
      )}
      <span className="leading-none whitespace-nowrap">{status.label}</span>
    </span>
  );
};

export default BidCandidateRowStatusBadge;
