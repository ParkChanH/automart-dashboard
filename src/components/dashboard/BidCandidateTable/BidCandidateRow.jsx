import React, { useState } from 'react';
import BidCandidateRowStatusBadge from '../BidCandidateRowStatusBadge';
import { formatPrice, formatPercent, truncateText } from '../../../utils/formatters';
import { calculateErrorRate } from '../../../utils/statusUtils';
import { Star, BarChart3, ExternalLink, MoreHorizontal } from 'lucide-react';

const BidCandidateRow = ({ 
  vehicle, 
  columns, 
  isSelected, 
  onClick, 
  isEven 
}) => {
  // 오차율 계산
  const errorRate = calculateErrorRate(vehicle.winning_bid, vehicle.estimated_price);
  const [watched, setWatched] = useState(false);
  const [showActions, setShowActions] = useState(false);

  // 액션 핸들러
  const handleWatchlistToggle = (e) => {
    e.stopPropagation();
    setWatched(!watched);
    console.log('Toggle watchlist:', vehicle.id || vehicle.license_plate);
  };

  const handleSimulation = (e) => {
    e.stopPropagation();
    console.log('Show simulation:', vehicle);
    // TODO: 시뮬레이션 모달 열기
  };

  const handleOriginalPage = (e) => {
    e.stopPropagation();
    if (vehicle.full_detail_url || vehicle.link) {
      window.open(vehicle.full_detail_url || vehicle.link, '_blank');
    }
  };

  // 키보드 단축키 핸들러
  const handleKeyDown = (e) => {
    if (!isSelected) return;
    
    switch (e.key) {
      case 'w':
      case 'W':
        handleWatchlistToggle(e);
        break;
      case 's':
      case 'S':
        handleSimulation(e);
        break;
      case 'o':
      case 'O':
        handleOriginalPage(e);
        break;
      case 'Escape':
        setShowActions(false);
        break;
    }
  };
  
  // 행 스타일
  const rowClasses = `
    border-b transition-all cursor-pointer
    ${isEven ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 hover:bg-gray-100'}
    ${isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''}
  `;

  // 셀 렌더링 함수
  const renderCell = (column) => {
    const cellClasses = 'py-2 px-3 align-middle';
    
    switch (column.key) {
      case 'vehicle_name':
        return (
          <td className={`${cellClasses} text-left min-w-[200px]`}>
            <div className="flex flex-col">
              <div className="font-semibold text-gray-900 text-sm leading-tight">
                {truncateText(vehicle.vehicle_name || vehicle.name, 25)}
              </div>
              <div className="text-xs text-gray-500 leading-tight mt-0.5">
                {vehicle.license_plate || vehicle.license || '-'}
              </div>
            </div>
          </td>
        );
        
      case 'organization_name':
        return (
          <td className={`${cellClasses} text-left min-w-[120px]`}>
            <div className="text-sm font-medium text-gray-700 leading-tight">
              {truncateText(vehicle.organization_name || vehicle.org || '-', 20)}
            </div>
          </td>
        );
        
      case 'estimated_price':
        return (
          <td className={`${cellClasses} text-right min-w-[100px]`}>
            <div className="font-semibold text-blue-600 text-sm leading-tight">
              {formatPrice(vehicle.estimated_price || 0)}
            </div>
          </td>
        );
        
      case 'winning_bid':
        return (
          <td className={`${cellClasses} text-right min-w-[100px]`}>
            <div className="font-bold text-gray-900 text-sm leading-tight">
              {formatPrice(vehicle.winning_bid || vehicle.price || 0)}
            </div>
          </td>
        );
        
      case 'error_rate':
        return (
          <td className={`${cellClasses} text-right min-w-[80px]`}>
            <div className={`font-medium text-sm leading-tight ${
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
          <td className={`${cellClasses} text-center min-w-[80px]`}>
            <BidCandidateRowStatusBadge 
              errorRate={errorRate}
              direction={errorRate >= 0 ? 'over' : 'under'}
              size="sm"
              className="inline-flex"
            />
          </td>
        );
        
      case 'model_year':
        return (
          <td className={`${cellClasses} text-left min-w-[60px]`}>
            <div className="text-sm text-gray-700 leading-tight">
              {vehicle.model_year ? `${vehicle.model_year}년` : '알 수 없음'}
            </div>
          </td>
        );
        
      case 'mileage':
        return (
          <td className={`${cellClasses} text-right min-w-[80px]`}>
            <div className="text-sm text-gray-700 leading-tight">
              {vehicle.mileage ? `${vehicle.mileage.toLocaleString('ko-KR')}km` : '0km'}
            </div>
          </td>
        );
        
      case 'bid_count':
        return (
          <td className={`${cellClasses} text-right min-w-[60px]`}>
            <div className="text-sm text-gray-700 leading-tight">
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
      onKeyDown={handleKeyDown}
      tabIndex={isSelected ? 0 : -1}
    >
      {columns.map((column) => (
        <React.Fragment key={column.key}>
          {renderCell(column)}
        </React.Fragment>
      ))}
      {/* 액션 버튼 컬럼 */}
      <td className="py-2 px-3 text-right align-middle min-w-[120px]">
        <div className="flex items-center justify-end gap-1">
          {/* 관심 목록 */}
          <button
            onClick={handleWatchlistToggle}
            className={`p-1 rounded transition-colors ${
              watched 
                ? 'text-yellow-500 hover:bg-yellow-50' 
                : 'text-gray-400 hover:text-yellow-500 hover:bg-gray-50'
            }`}
            title={watched ? '관심 해제 (W)' : '관심 추가 (W)'}
          >
            <Star className={`w-3.5 h-3.5 ${watched ? 'fill-current' : ''}`} />
          </button>
          
          {/* 시뮬레이션 */}
          <button
            onClick={handleSimulation}
            className="p-1 text-gray-400 hover:text-blue-500 hover:bg-gray-50 rounded transition-colors"
            title="입찰 시뮬레이션 (S)"
          >
            <BarChart3 className="w-3.5 h-3.5" />
          </button>
          
          {/* 원본 페이지 */}
          <button
            onClick={handleOriginalPage}
            disabled={!vehicle.full_detail_url && !vehicle.link}
            className={`p-1 rounded transition-colors ${
              vehicle.full_detail_url || vehicle.link
                ? 'text-gray-400 hover:text-green-500 hover:bg-gray-50' 
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title="원본 페이지 (O)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          
          {/* 더보기 */}
          <button
            onClick={() => setShowActions(!showActions)}
            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors"
            title="더보기"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default BidCandidateRow;
