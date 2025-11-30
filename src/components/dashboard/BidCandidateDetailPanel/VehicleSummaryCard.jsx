import React from 'react';
import { Car, Calendar, Gauge, Users } from 'lucide-react';
import { formatYear, formatMileage, formatNumber } from '../../../utils/formatters';

const VehicleSummaryCard = ({ vehicle }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-green-50 rounded-lg">
          <Car className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">차량 정보</h3>
          <p className="text-xs text-gray-500">기본 제원 정보</p>
        </div>
      </div>

      {/* 차량 정보 그리드 */}
      <div className="grid grid-cols-2 gap-4">
        {/* 차량명 */}
        <div className="col-span-2">
          <div className="text-sm text-gray-600 mb-1">차량명</div>
          <div className="font-medium text-gray-900">
            {vehicle.vehicle_name || vehicle.name || '알 수 없음'}
          </div>
        </div>

        {/* 연식 */}
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Calendar className="w-3 h-3" />
            연식
          </div>
          <div className="font-medium text-gray-900">
            {formatYear(vehicle.model_year)}
          </div>
        </div>

        {/* 주행거리 */}
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Gauge className="w-3 h-3" />
            주행거리
          </div>
          <div className="font-medium text-gray-900">
            {formatMileage(vehicle.mileage)}
          </div>
        </div>

        {/* 차량번호 */}
        <div>
          <div className="text-sm text-gray-600 mb-1">차량번호</div>
          <div className="font-medium text-gray-900">
            {vehicle.license_plate || vehicle.license || '-'}
          </div>
        </div>

        {/* 입찰 건수 */}
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Users className="w-3 h-3" />
            입찰 건수
          </div>
          <div className="font-medium text-gray-900">
            {formatNumber(vehicle.bid_count || vehicle.bids)}건
          </div>
        </div>
      </div>

      {/* 추가 정보 */}
      {(vehicle.fuel_type || vehicle.transmission || vehicle.location) && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap gap-3 text-sm">
            {vehicle.fuel_type && (
              <div className="flex items-center gap-1">
                <span className="text-gray-600">연료:</span>
                <span className="font-medium text-gray-900">{vehicle.fuel_type}</span>
              </div>
            )}
            {vehicle.transmission && (
              <div className="flex items-center gap-1">
                <span className="text-gray-600">변속기:</span>
                <span className="font-medium text-gray-900">{vehicle.transmission}</span>
              </div>
            )}
            {vehicle.location && (
              <div className="flex items-center gap-1">
                <span className="text-gray-600">보관소:</span>
                <span className="font-medium text-gray-900">{vehicle.location}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleSummaryCard;
