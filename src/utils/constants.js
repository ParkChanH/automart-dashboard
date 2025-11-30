// 상태 태그 기준 상수
export const ERROR_RATE_THRESHOLDS = {
  HIGH_RISK: 10,      // +10% 이상: 고위험
  CAUTION: 5,         // +5~10%: 주의
  NORMAL_LOW: -5,     // -5~+5%: 정상
  OPPORTUNITY: -5     // -5% 이하: 저평가(기회)
};

export const STATUS_CONFIG = {
  HIGH_RISK: { 
    label: '고위험', 
    color: 'red', 
    bgColor: 'bg-red-100', 
    textColor: 'text-red-700',
    icon: '⚠️' 
  },
  CAUTION: { 
    label: '주의', 
    color: 'yellow', 
    bgColor: 'bg-yellow-100', 
    textColor: 'text-yellow-700',
    icon: '⚡' 
  },
  NORMAL: { 
    label: '정상', 
    color: 'green', 
    bgColor: 'bg-green-100', 
    textColor: 'text-green-700',
    icon: '✅' 
  },
  OPPORTUNITY: { 
    label: '기회', 
    color: 'blue', 
    bgColor: 'bg-blue-100', 
    textColor: 'text-blue-700',
    icon: '🎯' 
  }
};

// 테이블 컬럼 설정
export const TABLE_COLUMNS = {
  // 핵심 컬럼 (항상 표시)
  CORE: [
    { key: 'vehicle_name', label: '차량명', sortable: true, align: 'left' },
    { key: 'organization_name', label: '기관명', sortable: true, align: 'left' },
    { key: 'estimated_price', label: '모델 기준가', sortable: true, align: 'right' },
    { key: 'winning_bid', label: '실제 낙찰가', sortable: true, align: 'right' },
    { key: 'error_rate', label: '오차율', sortable: true, align: 'right' },
    { key: 'status', label: '상태', sortable: false, align: 'center' }
  ],
  // 보조 컬럼 (토글 가능)
  AUXILIARY: [
    { key: 'model_year', label: '연식', sortable: true, align: 'left' },
    { key: 'mileage', label: '주행거리', sortable: true, align: 'right' },
    { key: 'bid_count', label: '경쟁률', sortable: true, align: 'right' }
  ]
};
