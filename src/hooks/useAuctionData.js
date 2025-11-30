import { useState, useEffect, useMemo } from 'react';

const useAuctionData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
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

  // 데이터 로딩
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/auction_results.json');
        if (!response.ok) {
          throw new Error('데이터를 불러올 수 없습니다');
        }
        const jsonData = await response.json();
        setData(jsonData);
        setError(null);
      } catch (err) {
        setError(err.message);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 원본 데이터 파싱 및 가공
  const vehicles = useMemo(() => {
    if (!data?.organizations) return [];

    const allVehicles = [];
    data.organizations.forEach(org => {
      if (org.vehicles && Array.isArray(org.vehicles)) {
        org.vehicles.forEach(vehicle => {
          if (vehicle && vehicle.license_plate && vehicle.winning_bid) {
            const processedVehicle = {
              ...vehicle,
              id: `${org.organization_name}_${vehicle.license_plate}`, // 고유 ID
              name: vehicle.vehicle_name || '알 수 없음',
              license: vehicle.license_plate || '',
              price: vehicle.winning_bid || 0,
              bids: vehicle.bid_count || 0,
              year: vehicle.model_year || 2020,
              mileage: vehicle.mileage || 0,
              org: org.organization_name || '알 수 없음',
              link: vehicle.full_detail_url || `https://www.automart.co.kr/search/search_list.asp?searchKeyword=${encodeURIComponent(vehicle.license_plate)}`,
              fuel_type: vehicle.fuel_type || '알 수 없음',
              transmission: vehicle.transmission || '알 수 없음',
              color: vehicle.color || '알 수 없음',
              estimated_price: vehicle.estimated_price || 0,
              images: vehicle.images || []
            };

            // 시세 대비 및 기회 점수 계산
            processedVehicle.market_comparison = calculateMarketPriceComparison(processedVehicle, allVehicles);
            processedVehicle.opportunity_score = calculateOpportunityScore(
              processedVehicle, 
              processedVehicle.market_comparison, 
              processedVehicle.bids
            );
            processedVehicle.competition_hint = getCompetitionHint(processedVehicle, allVehicles);

            allVehicles.push(processedVehicle);
          }
        });
      }
    });

    return allVehicles;
  }, [data]);

  // 필터링된 차량
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(vehicle => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = !filters.search || 
        vehicle.name.toLowerCase().includes(searchLower) ||
        vehicle.license.toLowerCase().includes(searchLower) ||
        vehicle.org.toLowerCase().includes(searchLower);

      const priceInMan = vehicle.price / 10000;
      const matchesBudget = priceInMan >= filters.budgetMin && priceInMan <= filters.budgetMax;

      const matchesYear = vehicle.year >= filters.yearMin && vehicle.year <= filters.yearMax;

      const mileageInMan = vehicle.mileage / 10000;
      const matchesMileage = mileageInMan >= filters.mileageMin && mileageInMan <= filters.mileageMax;

      const matchesCompetition = vehicle.bids >= filters.competitionMin && vehicle.bids <= filters.competitionMax;

      let matchesMarket = true;
      if (filters.marketComparison === 'cheap') {
        matchesMarket = vehicle.market_comparison < -5;
      } else if (filters.marketComparison === 'normal') {
        matchesMarket = vehicle.market_comparison >= -5 && vehicle.market_comparison <= 5;
      } else if (filters.marketComparison === 'expensive') {
        matchesMarket = vehicle.market_comparison > 5;
      }

      return matchesSearch && matchesBudget && matchesYear && matchesMileage && matchesCompetition && matchesMarket;
    });
  }, [vehicles, filters]);

  // KPI 계산
  const kpis = useMemo(() => {
    if (vehicles.length === 0) {
      return {
        totalVehicles: 0,
        avgPrice: 0,
        medianPrice: 0,
        avgCompetition: 0,
        opportunityVehicles: 0,
        updateTime: new Date().toLocaleString('ko-KR')
      };
    }

    // 유효한 데이터만 필터링
    const validVehicles = vehicles.filter(v => v.price > 0);
    const avgPrice = validVehicles.length > 0 ? validVehicles.reduce((sum, v) => sum + v.price, 0) / validVehicles.length : 0;
    
    const sortedPrices = validVehicles.map(v => v.price).sort((a, b) => a - b);
    const medianPrice = sortedPrices.length > 0 ? sortedPrices[Math.floor(sortedPrices.length / 2)] : 0;
    
    // 경쟁률 계산 (유효한 입찰수만)
    const validBidVehicles = vehicles.filter(v => v.bids > 0);
    const avgCompetition = validBidVehicles.length > 0 ? validBidVehicles.reduce((sum, v) => sum + v.bids, 0) / validBidVehicles.length : 0;
    
    // 기회 차량: 저평가(-5% 이하) + 저경쟁(5건 이하)
    const opportunityVehicles = vehicles.filter(v => {
      const errorRate = v.estimated_price > 0 ? ((v.price - v.estimated_price) / v.estimated_price) * 100 : 0;
      return errorRate <= -5 && v.bids <= 5;
    }).length;

    return {
      totalVehicles: vehicles.length,
      avgPrice,
      medianPrice,
      avgCompetition,
      opportunityVehicles,
      updateTime: data?.scraping_date ? new Date(data.scraping_date).toLocaleString('ko-KR') : new Date().toLocaleString('ko-KR')
    };
  }, [vehicles, data]);

  // 추천 차량 (기회 점수 높은 순)
  const recommended = useMemo(() => {
    return vehicles
      .filter(v => v.opportunity_score >= 80)
      .sort((a, b) => b.opportunity_score - a.opportunity_score)
      .slice(0, 10);
  }, [vehicles]);

  return {
    data,
    loading,
    error,
    vehicles,
    filteredVehicles,
    kpis,
    recommended,
    filters,
    setFilters
  };
};

// 보조 함수들
const calculateMarketPriceComparison = (vehicle, allVehicles) => {
  const similarVehicles = allVehicles.filter(v => 
    v && v.name && vehicle.name &&
    getVehicleType(v.name) === getVehicleType(vehicle.name) &&
    Math.abs((v.year || 2020) - (vehicle.year || 2020)) <= 1 &&
    Math.abs((v.mileage || 0) - (vehicle.mileage || 0)) <= 20000
  );

  if (similarVehicles.length === 0) return 0;
  const avgSimilarPrice = similarVehicles.reduce((sum, v) => sum + (v.price || 0), 0) / similarVehicles.length;
  return avgSimilarPrice > 0 ? ((vehicle.price || 0) - avgSimilarPrice) / avgSimilarPrice * 100 : 0;
};

const calculateOpportunityScore = (vehicle, marketComparison, competition) => {
  if (!vehicle) return 50;
  
  let score = 50;
  if (marketComparison < -10) score += 30;
  else if (marketComparison < -5) score += 15;
  
  if (competition <= 5) score += 20;
  else if (competition <= 10) score += 10;
  else if (competition > 20) score -= 10;

  return Math.min(100, Math.max(0, score));
};

const getCompetitionHint = (vehicle, allVehicles) => {
  if (!vehicle || !vehicle.bids) return '경쟁률 정보 없음';
  
  const avgCompetition = allVehicles.length > 0 ? allVehicles.reduce((sum, v) => sum + (v.bids || 0), 0) / allVehicles.length : 0;
  
  if (vehicle.bids < avgCompetition * 0.5) {
    return `경쟁률 매우 낮음 (평균 ${avgCompetition.toFixed(1)}건의 ${((vehicle.bids/avgCompetition)*100).toFixed(0)}%)`;
  } else if (vehicle.bids < avgCompetition) {
    return `경쟁률 낮음 (평균 대비 ${((vehicle.bids/avgCompetition)*100).toFixed(0)}%)`;
  } else if (vehicle.bids > avgCompetition * 1.5) {
    return `경쟁률 매우 높음 (평균 ${avgCompetition.toFixed(1)}건의 ${((vehicle.bids/avgCompetition)*100).toFixed(0)}%)`;
  } else {
    return `경쟁률 보통 (평균 ${avgCompetition.toFixed(1)}건)`;
  }
};

const getVehicleType = (carName) => {
  if (!carName) return '국산 일반';
  
  if (carName.includes('벤츠') || carName.includes('BMW') || carName.includes('아우디') || carName.includes('렉서스')) {
    return '수입차(고급)';
  }
  if (carName.includes('SUV') || carName.includes('RV') || carName.includes('싼타페') || carName.includes('투싼') || carName.includes('카니발')) {
    return '국산 SUV/RV';
  }
  return '국산 일반';
};

export { useAuctionData };
