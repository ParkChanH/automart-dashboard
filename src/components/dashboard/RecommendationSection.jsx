import React, { useState } from 'react';
import { ArrowUpDown, Grid, Table } from 'lucide-react';
import AppliedFilterTags from './AppliedFilterTags';
import VehicleRecommendationCards from './VehicleRecommendationCards';

const RecommendationSection = ({ 
  vehicles,
  filters,
  onRemove,
  totalCount, 
  sortBy, 
  sortOrder, 
  onSort,
  children 
}) => {
  const [viewMode, setViewMode] = useState('all'); // 'cards', 'table', 'all'

  const sortOptions = [
    { value: 'opportunity_score', label: '기회 점수' },
    { value: 'price', label: '낙찰가' },
    { value: 'market_comparison', label: '시세 대비' },
    { value: 'bids', label: '경쟁률' },
    { value: 'name', label: '차량명' },
    { value: 'year', label: '연식' },
    { value: 'mileage', label: '주행거리' },
  ];

  const handleSortChange = (e) => {
    const field = e.target.value;
    onSort(field);
  };

  const toggleSortOrder = () => {
    onSort(sortBy);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm">
      {/* 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 border-b border-gray-200 gap-4">
        <h2 className="text-lg font-semibold text-gray-900">
          📋 내 조건에 맞는 입찰 추천 리스트
          <span className="text-sm font-normal text-gray-500 ml-2">
            (총 {totalCount}대)
          </span>
        </h2>
        
        {/* 정렬 및 뷰 컨트롤 */}
        <div className="flex items-center gap-3">
          {/* 정렬 드롭다운 */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              onClick={toggleSortOrder}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title={sortOrder === 'asc' ? '내림차순' : '오름차순'}
            >
              <ArrowUpDown className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* 뷰 토글 */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'cards' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="카드 뷰"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'table' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="테이블 뷰"
            >
              <Table className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'all' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="전체 보기"
            >
              전체
            </button>
          </div>
        </div>
      </div>

      {/* 본문 */}
      <div className="p-6">
        <AppliedFilterTags filters={filters} onRemove={onRemove} />
        
        {/* 뷰 모드에 따른 컨텐츠 렌더링 */}
        {(viewMode === 'cards' || viewMode === 'all') && (
          <VehicleRecommendationCards vehicles={vehicles} />
        )}
        
        {(viewMode === 'table' || viewMode === 'all') && (
          <div className={viewMode === 'all' ? 'mt-8' : ''}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationSection;
