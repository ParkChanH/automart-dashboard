// 상태 계산 유틸리티 함수
import { ERROR_RATE_THRESHOLDS, STATUS_CONFIG } from './constants';

export const getOpportunityStatus = (errorRate) => {
  if (errorRate >= ERROR_RATE_THRESHOLDS.HIGH_RISK) {
    return STATUS_CONFIG.HIGH_RISK;
  }
  if (errorRate >= ERROR_RATE_THRESHOLDS.CAUTION) {
    return STATUS_CONFIG.CAUTION;
  }
  if (errorRate >= ERROR_RATE_THRESHOLDS.NORMAL_LOW) {
    return STATUS_CONFIG.NORMAL;
  }
  return STATUS_CONFIG.OPPORTUNITY;
};

export const getErrorRateColor = (errorRate) => {
  const status = getOpportunityStatus(errorRate);
  return status.color;
};

export const calculateErrorRate = (actualPrice, estimatedPrice) => {
  if (!estimatedPrice || estimatedPrice === 0) return 0;
  return ((actualPrice - estimatedPrice) / estimatedPrice) * 100;
};

export const getBidCompetitionLevel = (bidCount) => {
  if (bidCount > 15) return '높음';
  if (bidCount > 5) return '보통';
  return '낮음';
};

export const getBidCompetitionBadgeClass = (bidCount) => {
  if (bidCount > 15) return 'bg-red-100 text-red-700';
  if (bidCount > 5) return 'bg-yellow-100 text-yellow-700';
  return 'bg-green-100 text-green-700';
};
