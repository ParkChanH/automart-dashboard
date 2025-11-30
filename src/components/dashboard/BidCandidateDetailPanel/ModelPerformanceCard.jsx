import React from 'react';
import { TrendingUp, TrendingDown, Minus, Target, AlertCircle } from 'lucide-react';
import { formatPrice, formatPercent } from '../../../utils/formatters';
import { calculateErrorRate } from '../../../utils/statusUtils';

const ModelPerformanceCard = ({ vehicle }) => {
  const errorRate = calculateErrorRate(vehicle.winning_bid, vehicle.estimated_price);
  
  // 오차율에 따른 아이콘과 색상 결정
  const getErrorIcon = () => {
    if (Math.abs(errorRate) <= 5) return <Target className="w-5 h-5 text-green-600" />;
    if (errorRate > 5) return <TrendingUp className="w-5 h-5 text-red-600" />;
    return <TrendingDown className="w-5 h-5 text-blue-600" />;
  };

  const getErrorColor = () => {
    if (Math.abs(errorRate) <= 5) return 'text-green-600';
    if (errorRate > 5) return 'text-red-600';
    return 'text-blue-600';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-blue-50 rounded-lg">
          {getErrorIcon()}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">모델 성능 분석</h3>
          <p className="text-xs text-gray-500">예측 가격 대비 실제 낙찰가</p>
        </div>
      </div>

      {/* 가격 비교 */}
      <div className="space-y-3">
        {/* 모델 기준가 */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">모델 기준가</span>
          <span className="font-semibold text-blue-600">
            {formatPrice(vehicle.estimated_price || 0)}
          </span>
        </div>

        {/* 실제 낙찰가 */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">실제 낙찰가</span>
          <span className="font-bold text-gray-900">
            {formatPrice(vehicle.winning_bid || 0)}
          </span>
        </div>

        {/* 오차율 */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span className="text-sm text-gray-600">예측 오차율</span>
          <div className="flex items-center gap-2">
            <span className={`font-bold ${getErrorColor()}`}>
              {formatPercent(errorRate)}
            </span>
            {Math.abs(errorRate) > 10 && (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
          </div>
        </div>

        {/* 간단 시각화 */}
        <div className="mt-4">
          <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
            {/* 모델 기준가 바 */}
            <div 
              className="absolute left-0 top-0 h-full w-1/2 bg-blue-400 opacity-60"
            />
            {/* 실제 낙찰가 마커 */}
            <div 
              className="absolute top-1/2 transform -translate-y-1/2 w-1 h-3 bg-red-600"
              style={{ 
                left: `${Math.max(10, Math.min(90, 50 + (errorRate * 2)))}%` 
              }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-500">0%</span>
            <span className="text-xs text-gray-500">100%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelPerformanceCard;
