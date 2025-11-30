import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';

const FilterPanel = ({ filters, onFilterChange, totalCount }) => {
  const handleInputChange = (field, value) => {
    onFilterChange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleReset = () => {
    onFilterChange({
      search: '',
      budgetMin: 0,
      budgetMax: 10000,
      yearMin: 2000,
      yearMax: 2025,
      mileageMin: 0,
      mileageMax: 200,
      competitionMin: 0,
      competitionMax: 50,
      marketComparison: 'all'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          차량 검색 및 필터
        </h3>
        <button
          onClick={handleReset}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          title="필터 초기화"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 차량명 검색 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          차량명 검색
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleInputChange('search', e.target.value)}
            placeholder="차량명 입력 (예: 그랜저, 카니발)"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* 예산 범위 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          예산 범위: <span className="text-blue-600">{filters.budgetMin} - {filters.budgetMax}만원</span>
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="5000"
            step="100"
            value={filters.budgetMax}
            onChange={(e) => handleInputChange('budgetMax', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.budgetMin}
              onChange={(e) => handleInputChange('budgetMin', parseInt(e.target.value) || 0)}
              placeholder="최소"
              min="0"
              max="5000"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <input
              type="number"
              value={filters.budgetMax}
              onChange={(e) => handleInputChange('budgetMax', parseInt(e.target.value) || 0)}
              placeholder="최대"
              min="0"
              max="5000"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 연식 범위 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          연식 범위: <span className="text-blue-600">{filters.yearMin} - {filters.yearMax}년</span>
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="2000"
            max="2025"
            value={filters.yearMin}
            onChange={(e) => handleInputChange('yearMin', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.yearMin}
              onChange={(e) => handleInputChange('yearMin', parseInt(e.target.value) || 2000)}
              placeholder="최소"
              min="2000"
              max="2025"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <input
              type="number"
              value={filters.yearMax}
              onChange={(e) => handleInputChange('yearMax', parseInt(e.target.value) || 2025)}
              placeholder="최대"
              min="2000"
              max="2025"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 주행거리 범위 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          주행거리: <span className="text-blue-600">{filters.mileageMin} - {filters.mileageMax}만km</span>
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="300"
            step="10"
            value={filters.mileageMax}
            onChange={(e) => handleInputChange('mileageMax', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.mileageMin}
              onChange={(e) => handleInputChange('mileageMin', parseInt(e.target.value) || 0)}
              placeholder="최소"
              min="0"
              max="300"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <input
              type="number"
              value={filters.mileageMax}
              onChange={(e) => handleInputChange('mileageMax', parseInt(e.target.value) || 200)}
              placeholder="최대"
              min="0"
              max="300"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 경쟁률 범위 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          경쟁률: <span className="text-blue-600">{filters.competitionMin} - {filters.competitionMax}건</span>
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="200"
            step="5"
            value={filters.competitionMax}
            onChange={(e) => handleInputChange('competitionMax', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.competitionMin}
              onChange={(e) => handleInputChange('competitionMin', parseInt(e.target.value) || 0)}
              placeholder="최소"
              min="0"
              max="200"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <input
              type="number"
              value={filters.competitionMax}
              onChange={(e) => handleInputChange('competitionMax', parseInt(e.target.value) || 50)}
              placeholder="최대"
              min="0"
              max="200"
              className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 시세 대비 필터 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">시세 대비</label>
        <div className="space-y-2">
          {[
            { value: 'all', label: '전체' },
            { value: 'cheap', label: '저평가 (-5% 이하)' },
            { value: 'normal', label: '보통 (-5% ~ +5%)' },
            { value: 'expensive', label: '고평가 (+5% 이상)' }
          ].map(option => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="marketComparison"
                value={option.value}
                checked={filters.marketComparison === option.value}
                onChange={(e) => handleInputChange('marketComparison', e.target.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 결과 요약 */}
      <div className="pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <span className="font-medium">{totalCount}대</span> 중 
          <span className="font-medium text-blue-600 ml-1">
            {/* filtered count는 부모 컴포넌트에서 계산해서 전달 */}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
