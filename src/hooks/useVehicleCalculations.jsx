import { useMemo } from 'react';

export const useVehicleCalculations = (vehicle) => {
  const calculations = useMemo(() => {
    if (!vehicle) {
      return {
        estimatedProfit: 0,
        competitionLevel: '정보 없음',
        priceLevel: '보통',
        profitMargin: 0
      };
    }

    // 예상 수익률 계산 (실제 낙찰가 vs 모델 기준가)
    const estimatedProfit = vehicle.estimated_price 
      ? ((vehicle.winning_bid - vehicle.estimated_price) / vehicle.estimated_price * 100)
      : 0;

    // 경쟁률 분석
    let competitionLevel = '낮음';
    if (vehicle.bid_count > 15) competitionLevel = '높음';
    else if (vehicle.bid_count > 5) competitionLevel = '보통';

    // 가격 수준 분석
    let priceLevel = '보통';
    if (estimatedProfit < -10) priceLevel = '저평가';
    else if (estimatedProfit > 10) priceLevel = '고평가';

    // 수익 마진
    const profitMargin = vehicle.estimated_price 
      ? (vehicle.winning_bid - vehicle.estimated_price)
      : 0;

    return {
      estimatedProfit,
      competitionLevel,
      priceLevel,
      profitMargin
    };
  }, [vehicle]);

  return calculations;
};
