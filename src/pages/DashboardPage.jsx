import React, { useState } from 'react';
import KPICardGrid from '../components/dashboard/KPICardGrid';
import FilterPanel from '../components/dashboard/FilterPanel';
import VehicleTable from '../components/dashboard/VehicleTable';
import RecommendationSection from '../components/dashboard/RecommendationSection';
import AppliedFilterTags from '../components/dashboard/AppliedFilterTags';
import MobileFilterModal from '../components/dashboard/MobileFilterModal';
import { Search, Download, HelpCircle, Filter } from 'lucide-react';

const DashboardPage = ({ 
  kpis, 
  vehicles, 
  recommended, 
  filters, 
  onFilterChange, 
  totalCount 
}) => {
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleFilterRemove = (filterKey) => {
    // 필터 제거 로직
    const newFilters = { ...filters };
    
    switch (filterKey) {
      case 'search':
        newFilters.search = '';
        break;
      case 'budget':
        newFilters.budgetMin = 0;
        newFilters.budgetMax = 10000;
        break;
      case 'year':
        newFilters.yearMin = 2000;
        newFilters.yearMax = 2025;
        break;
      case 'mileage':
        newFilters.mileageMin = 0;
        newFilters.mileageMax = 200;
        break;
      case 'competition':
        newFilters.competitionMin = 0;
        newFilters.competitionMax = 50;
        break;
      case 'marketComparison':
        newFilters.marketComparison = 'all';
        break;
      default:
        break;
    }
    
    onFilterChange(newFilters);
  };

  const exportCSV = () => {
    const headers = ['차명', '차량번호', '연식', '주행거리', '낙찰가', '경쟁률', '시세대비', '기회점수', '기관'];
    const rows = vehicles.map(v => [
      v.name,
      v.license,
      v.year,
      v.mileage,
      v.price,
      v.bids,
      v.market_comparison.toFixed(1) + '%',
      v.opportunity_score,
      v.org || ''
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `auction_analysis_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white rounded-2xl shadow-sm p-6 lg:p-8 mb-6 lg:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              오토마트 입찰 의사결정 대시보드
            </h1>
            <p className="text-gray-600 text-sm lg:text-base mt-2">
              오늘 입찰 기준 · 최종 업데이트: {kpis.updateTime}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV 내보내기</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">도움말</span>
            </button>
          </div>
        </div>
      </header>

      {/* KPI 카드 그리드 */}
      <KPICardGrid kpis={kpis} />

      {/* 본문 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8 pt-6 border-t border-gray-200">
        {/* 필터 패널 */}
        <div className="lg:col-span-1">
          {/* 데스크톱: 고정 필터 패널 */}
          <div className="hidden lg:block">
            <FilterPanel 
              filters={filters}
              onFilterChange={onFilterChange}
              totalCount={totalCount}
            />
          </div>
          
          {/* 모바일: 필터 버튼 */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span className="font-medium">필터 설정</span>
            </button>
          </div>
        </div>

        {/* 차량 리스트 */}
        <div className="lg:col-span-3">
          <RecommendationSection
            vehicles={vehicles}
            filters={filters}
            onRemove={handleFilterRemove}
            totalCount={vehicles.length}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          >
            <AppliedFilterTags 
              filters={filters} 
              onRemove={handleFilterRemove} 
            />
            <VehicleTable 
              vehicles={vehicles}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </RecommendationSection>
        </div>
      </div>

      {/* 모바일 필터 모달 */}
      <MobileFilterModal 
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
      >
        <FilterPanel 
          filters={filters}
          onFilterChange={onFilterChange}
          totalCount={totalCount}
        />
      </MobileFilterModal>
    </div>
  );
};

export default DashboardPage;
