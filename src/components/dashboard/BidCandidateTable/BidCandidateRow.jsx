import React from 'react';
import BidCandidateRowStatusBadge from '../BidCandidateRowStatusBadge';
import { formatPrice, formatPercent, truncateText } from '../../utils/formatters';
import { calculateErrorRate } from '../../utils/statusUtils';

const BidCandidateRow = ({ 
  vehicle, 
  columns, 
  isSelected, 
  onClick, 
  isEven 
}) => {
  // 오차율 계산
  const errorRate = calculateErrorRate(vehicle.winning_bid, vehicle.estimated_price);
  
  // 행 스타일
  const rowClasses = `
    border-b transition-all cursor-pointer
    ${isEven ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 hover:bg-gray-100'}
    ${isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''}
  `;

  // 셀 렌더링 함수
  const renderCell = (column) => {
    const cellClasses = 'py-3 px-4';
    
    switch (column.key) {
      case 'vehicle_name':
        return (
          <td className={`${cellClasses} text-left`}>
            <div>
              <div className="font-semibold text-gray-900">
                {truncateText(vehicle.vehicle_name || vehicle.name, 25)}
              </div>
              <div className="text-sm text-gray-500">
                {vehicle.license_plate || vehicle.license || '-'}
              </div>
            </div>
          </td>
        );
        
      case 'organization_name':
        return (
          <td className={`${cellClasses} text-left`}>
            <div className="text-sm font-medium text-gray-700">
              {truncateText(vehicle.organization_name || vehicle.org || '-', 20)}
            </div>
          </td>
        );
        
      case 'estimated_price':
        return (
          <td className={`${cellClasses} text-right`}>
            <div className="font-semibold text-blue-600">
              {formatPrice(vehicle.estimated_price || 0)}
            </div>
          </td>
        );
        
      case 'winning_bid':
        return (
          <td className={`${cellClasses} text-right`}>
            <div className="font-bold text-gray-900">
              {formatPrice(vehicle.winning_bid || vehicle.price || 0)}
            </div>
          </td>
        );
        
      case 'error_rate':
        return (
          <td className={`${cellClasses} text-right`}>
            <div className={`font-medium ${
              errorRate >= 10 ? 'text-red-600' :
              errorRate >= 5 ? 'text-yellow-600' :
              errorRate >= -5 ? 'text-green-600' :
              'text-blue-600'
            }`}>
              {formatPercent(errorRate)}
            </div>
          </td>
        );
        
      case 'status':
        return (
          <td className={`${cellClasses} text-center`}>
            <BidCandidateRowStatusBadge 
              errorRate={errorRate}
              direction={errorRate >= 0 ? 'over' : 'under'}
            />
          </td>
        );
        
      case 'model_year':
        return (
          <td className={`${cellClasses} text-left`}>
            <div className="text-sm text-gray-700">
              {vehicle.model_year ? `${vehicle.model_year}년` : '알 수 없음'}
            </div>
          </td>
        );
        
      case 'mileage':
        return (
          <td className={`${cellClasses} text-right`}>
            <div className="text-sm text-gray-700">
              {vehicle.mileage ? `${vehicle.mileage.toLocaleString('ko-KR')}km` : '0km'}
            </div>
          </td>
        );
        
      case 'bid_count':
        return (
          <td className={`${cellClasses} text-right`}>
            <div className="text-sm text-gray-700">
              {vehicle.bid_count || vehicle.bids || 0}건
            </div>
          </td>
        );
        
      default:
        return <td className={cellClasses}>-</td>;
    }
  };

  return (
    <tr 
      className={rowClasses}
      onClick={onClick}
    >
      {columns.map((column) => (
        <React.Fragment key={column.key}>
          {renderCell(column)}
        </React.Fragment>
      ))}
    </tr>
  );
};

export default BidCandidateRow;
