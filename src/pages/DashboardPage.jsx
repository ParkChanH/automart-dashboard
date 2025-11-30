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
  const [sortBy, setSortBy] = useState('winning_bid');
  const [sortOrder, setSortOrder] = useState('desc');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // 정렬된 데이터 계산
  const getSortedVehicles = () => {
    if (!vehicles || vehicles.length === 0) return [];
    
    // 중복 데이터 제거 - 차량명과 번호판으로 고유 식별
    const vehicleMap = new Map();
    
    vehicles.forEach(vehicle => {
      const uniqueKey = `${vehicle.vehicle_name || vehicle.name || ''}_${vehicle.license_plate || vehicle.license || ''}`;
      
      if (!vehicleMap.has(uniqueKey)) {
        vehicleMap.set(uniqueKey, vehicle);
      } else {
        // 중복 시 더 최신 데이터 유지 (winning_bid가 더 높거나 최신 데이터)
        const existing = vehicleMap.get(uniqueKey);
        const currentPrice = vehicle.winning_bid || vehicle.price || 0;
        const existingPrice = existing.winning_bid || existing.price || 0;
        
        // 현재 데이터가 더 가치있으면 교체
        if (currentPrice > existingPrice) {
          vehicleMap.set(uniqueKey, vehicle);
        }
      }
    });
    
    const uniqueVehicles = Array.from(vehicleMap.values());
    
    // 중복 제거 통계
    const removedCount = vehicles.length - uniqueVehicles.length;
    if (removedCount > 0) {
      console.log(`🧹 중복 데이터 제거: ${vehicles.length}개 → ${uniqueVehicles.length}개 (${removedCount}개 제거)`);
    }
    
    const sorted = [...uniqueVehicles].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'vehicle_name':
          aValue = a.vehicle_name || a.name || '';
          bValue = b.vehicle_name || b.name || '';
          return sortOrder === 'asc' 
            ? aValue.localeCompare(bValue, 'ko')
            : bValue.localeCompare(aValue, 'ko');
            
        case 'organization_name':
          aValue = a.organization_name || a.org || '';
          bValue = b.organization_name || b.org || '';
          return sortOrder === 'asc' 
            ? aValue.localeCompare(bValue, 'ko')
            : bValue.localeCompare(aValue, 'ko');
            
        case 'estimated_price':
          aValue = a.estimated_price || 0;
          bValue = b.estimated_price || 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'winning_bid':
          aValue = a.winning_bid || a.price || 0;
          bValue = b.winning_bid || b.price || 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'error_rate':
          // 오차율 계산
          aValue = a.estimated_price ? ((a.winning_bid - a.estimated_price) / a.estimated_price) * 100 : 0;
          bValue = b.estimated_price ? ((b.winning_bid - b.estimated_price) / b.estimated_price) * 100 : 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'status':
          // 상태 정렬: 오차율 기준으로 정렬 (고위험 > 주의 > 정상 > 기회)
          aValue = a.estimated_price ? ((a.winning_bid - a.estimated_price) / a.estimated_price) * 100 : 0;
          bValue = b.estimated_price ? ((b.winning_bid - b.estimated_price) / b.estimated_price) * 100 : 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'model_year':
          aValue = a.model_year || 0;
          bValue = b.model_year || 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'mileage':
          aValue = a.mileage || 0;
          bValue = b.mileage || 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'bid_count':
          aValue = a.bid_count || a.bids || 0;
          bValue = b.bid_count || b.bids || 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          
        default:
          return 0;
      }
    });
    
    return sorted;
  };

  const sortedVehicles = getSortedVehicles();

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
            vehicles={sortedVehicles}
            filters={filters}
            onRemove={handleFilterRemove}
            totalCount={sortedVehicles.length}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          >
            <AppliedFilterTags 
              filters={filters} 
              onRemove={handleFilterRemove} 
            />
            <VehicleTable 
              vehicles={sortedVehicles}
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
