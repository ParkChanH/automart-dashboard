import React from 'react';
import { X } from 'lucide-react';

const AppliedFilterTags = ({ filters, onRemove }) => {
  const getActiveFilters = () => {
    const active = [];
    
    // 검색어
    if (filters.search) {
      active.push({ key: 'search', label: `검색: ${filters.search}` });
    }
    
    // 예산 범위
    if (filters.budgetMin > 0 || filters.budgetMax < 10000) {
      active.push({
        key: 'budget',
        label: `예산 ${filters.budgetMin}-${filters.budgetMax}만원`
      });
    }
    
    // 연식 범위
    if (filters.yearMin > 2000 || filters.yearMax < 2025) {
      active.push({
        key: 'year',
        label: `연식 ${filters.yearMin}-${filters.yearMax}년`
      });
    }
    
    // 주행거리 범위
    if (filters.mileageMin > 0 || filters.mileageMax < 200) {
      active.push({
        key: 'mileage',
        label: `주행거리 ${filters.mileageMin}-${filters.mileageMax}만km`
      });
    }
    
    // 경쟁률 범위
    if (filters.competitionMin > 0 || filters.competitionMax < 50) {
      active.push({
        key: 'competition',
        label: `경쟁률 ${filters.competitionMin}-${filters.competitionMax}건`
      });
    }
    
    // 시세 대비
    if (filters.marketComparison !== 'all') {
      const labels = {
        cheap: '저평가',
        normal: '보통',
        expensive: '고평가'
      };
      active.push({
        key: 'marketComparison',
        label: `시세 대비: ${labels[filters.marketComparison]}`
      });
    }
    
    return active;
  };

  const activeFilters = getActiveFilters();

  if (activeFilters.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {activeFilters.map(filter => (
        <span
          key={filter.key}
          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full"
        >
          {filter.label}
          {onRemove && (
            <button
              onClick={() => onRemove(filter.key)}
              className="ml-1 hover:text-blue-900"
              title="필터 제거"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
};

export default AppliedFilterTags;
