import React from 'react';
import { Building, Calendar, FileText, ExternalLink } from 'lucide-react';
import { formatNumber } from '../../../utils/formatters';

const InstitutionInfoCard = ({ vehicle }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-purple-50 rounded-lg">
          <Building className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">기관 정보</h3>
          <p className="text-xs text-gray-500">판매 기관 및 공고 정보</p>
        </div>
      </div>

      {/* 기관 정보 */}
      <div className="space-y-3">
        {/* 기관명 */}
        <div>
          <div className="text-sm text-gray-600 mb-1">기관명</div>
          <div className="font-medium text-gray-900">
            {vehicle.organization_name || vehicle.org || '알 수 없음'}
          </div>
        </div>

        {/* 공고명 */}
        {vehicle.announcement && (
          <div>
            <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
              <FileText className="w-3 h-3" />
              공고명
            </div>
            <div className="font-medium text-gray-900">
              {vehicle.announcement}
            </div>
          </div>
        )}

        {/* 공고일시 */}
        {vehicle.announcement_date && (
          <div>
            <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
              <Calendar className="w-3 h-3" />
              공고일시
            </div>
            <div className="font-medium text-gray-900">
              {new Date(vehicle.announcement_date).toLocaleDateString('ko-KR')}
            </div>
          </div>
        )}

        {/* 총 차량수 */}
        {vehicle.total_vehicles && (
          <div>
            <div className="text-sm text-gray-600 mb-1">총 차량수</div>
            <div className="font-medium text-gray-900">
              {formatNumber(vehicle.total_vehicles)}대
            </div>
          </div>
        )}

        {/* 원본 링크 */}
        {vehicle.full_detail_url && (
          <div className="pt-3 border-t border-gray-100">
            <a
              href={vehicle.full_detail_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              원본 페이지 보기
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionInfoCard;
