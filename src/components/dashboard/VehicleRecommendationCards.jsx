import React, { useState } from 'react';
import { Star, TrendingUp, TrendingDown, Minus, ExternalLink, Car } from 'lucide-react';
import VehicleDetailModal from './VehicleDetailModal';

const VehicleRecommendationCards = ({ vehicles, maxItems = 6 }) => {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatPrice = (price) => {
    if (price >= 10000) {
      return `${(price / 10000).toFixed(1)}만원`;
    }
    return `${price.toLocaleString('ko-KR')}원`;
  };

  const getBadgeClass = (type, value) => {
    const baseClasses = "px-2 py-1 text-xs font-medium rounded-full";
    
    if (type === 'competition') {
      if (value > 20) return `${baseClasses} bg-red-100 text-red-700`;
      if (value > 10) return `${baseClasses} bg-yellow-100 text-yellow-700`;
      return `${baseClasses} bg-green-100 text-green-700`;
    }
    
    if (type === 'market') {
      if (value > 5) return `${baseClasses} bg-red-100 text-red-700`;
      if (value < -5) return `${baseClasses} bg-green-100 text-green-700`;
      return `${baseClasses} bg-gray-100 text-gray-700`;
    }
    
    return baseClasses;
  };

  const showVehicleDetail = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedVehicle(null);
  };

  const toggleWatchlist = (vehicleId) => {
    // TODO: 관심 목록 토글 로직
    console.log('Toggle watchlist for:', vehicleId);
  };

  const displayedVehicles = vehicles.slice(0, maxItems);

  if (displayedVehicles.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">⭐ 추천 차량</h3>
        <span className="text-sm text-gray-500">상위 {displayedVehicles.length}대</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedVehicles.map((vehicle, index) => (
          <div
            key={`${vehicle.id || 'vehicle'}_${index}`}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => showVehicleDetail(vehicle)}
          >
            {/* 썸네일 영역 */}
            <div className="w-full h-32 bg-gray-100 rounded-lg mb-3 overflow-hidden">
              {vehicle.images && vehicle.images.length > 0 ? (
                <img
                  src={vehicle.images[0]}
                  alt={`${vehicle.name} 썸네일`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="w-full h-full flex items-center justify-center text-gray-400" style={{ display: vehicle.images && vehicle.images.length > 0 ? 'none' : 'flex' }}>
                🚗
              </div>
            </div>

            {/* 차량 정보 */}
            <div className="space-y-2">
              <div>
                <div className="font-semibold text-gray-900 text-sm">{vehicle.name}</div>
                <div className="text-xs text-gray-500">{vehicle.license} • {vehicle.org || '-'}</div>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <div className="text-lg font-bold text-blue-600">{formatPrice(vehicle.price)}</div>
                  <div className="text-xs text-gray-500">최소 {formatPrice(vehicle.estimated_price || 0)}</div>
                </div>
                <div className="text-right space-y-1">
                  <div>
                    <span className={getBadgeClass('competition', vehicle.bids)}>
                      {vehicle.bids}건
                    </span>
                  </div>
                  <div>
                    <span className={getBadgeClass('market', vehicle.market_comparison)}>
                      {vehicle.market_comparison > 0 ? '+' : ''}{vehicle.market_comparison.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* 기회 점수 */}
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="text-xs text-gray-500">기회 점수</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  vehicle.opportunity_score >= 80 
                    ? 'bg-green-100 text-green-700'
                    : vehicle.opportunity_score >= 50
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {vehicle.opportunity_score}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 차량 상세 모달 */}
      <VehicleDetailModal
        vehicle={selectedVehicle}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </div>
  );
};

export default VehicleRecommendationCards;
