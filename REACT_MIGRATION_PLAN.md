# React 대시보드 컴포넌트 설계

## 📁 프로젝트 구조
```
src/
├── components/           # 재사용 컴포넌트
│   ├── ui/              # 기본 UI 컴포넌트
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Badge.jsx
│   │   ├── Card.jsx
│   │   └── Modal.jsx
│   ├── layout/          # 레이아웃 컴포넌트
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   └── Container.jsx
│   └── dashboard/       # 대시보드 전용 컴포넌트
│       ├── KPICard.jsx
│       ├── FilterPanel.jsx
│       ├── VehicleTable.jsx
│       ├── VehicleCard.jsx
│       ├── SearchBar.jsx
│       └── VehicleModal.jsx
├── hooks/               # 커스텀 훅
│   ├── useAuctionData.js
│   ├── useFilters.js
│   └── useLocalStorage.js
├── utils/               # 유틸리티 함수
│   ├── formatters.js
│   ├── calculations.js
│   └── constants.js
├── data/                # 데이터 관리
│   ├── auctionData.js
│   └── mockData.js
├── styles/              # 스타일
│   └── globals.css
├── App.jsx
└── main.jsx
```

## 🎯 컴포넌트별 책임

### 1. App.jsx (최상위 컴포넌트)
- 전체 레이아웃 관리
- 데이터 상태 관리
- 전역 이벤트 핸들링

### 2. KPICard.jsx
```jsx
// props: title, value, subtitle, trend, icon
<KPICard 
  title="총 분석 차량" 
  value={formatNumber(totalVehicles)} 
  subtitle="낙찰 데이터 기준"
  icon={<CarIcon />}
  trend="+12%"
/>
```

### 3. FilterPanel.jsx
```jsx
// props: filters, onFilterChange, onReset
<FilterPanel 
  filters={filters}
  onFilterChange={handleFilterChange}
  onReset={handleReset}
/>
```

### 4. VehicleTable.jsx (데스크톱)
```jsx
// props: vehicles, onSort, onVehicleClick, onWatchlistToggle
<VehicleTable 
  vehicles={filteredVehicles}
  onSort={handleSort}
  onVehicleClick={showVehicleDetail}
  onWatchlistToggle={toggleWatchlist}
/>
```

### 5. VehicleCard.jsx (모바일)
```jsx
// props: vehicle, onVehicleClick, onWatchlistToggle
<VehicleCard 
  vehicle={vehicle}
  onVehicleClick={showVehicleDetail}
  onWatchlistToggle={toggleWatchlist}
/>
```

## 🪝 커스텀 훅 설계

### useAuctionData.js
```jsx
const useAuctionData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 데이터 로딩, KPI 계산, 필터링 로직
  return { data, loading, error, refetch };
};
```

### useFilters.js
```jsx
const useFilters = (vehicles) => {
  const [filters, setFilters] = useState(initialFilters);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  
  // 필터 적용, 검색, 정렬 로직
  return { filters, setFilters, filteredVehicles };
};
```

## 🎨 스타일링 전략

### Tailwind CSS 설정
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        secondary: '#10b981',
        accent: '#f59e0b',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI'],
      },
    },
  },
};
```

### 컴포넌트 스타일링
- 기본 스타일: Tailwind 클래스
- 복잡한 스타일: CSS-in-JS (styled-components)
- 반응형: Tailwind 반응형 접두사 사용

## 📊 데이터 흐름

```
AuctionData (JSON) 
    ↓
useAuctionData Hook
    ↓
App.jsx (상태 관리)
    ↓
useFilters Hook (필터링/정렬)
    ↓
KPICard, VehicleTable, VehicleCard
```

## 🔄 마이그레이션 순서

### 1단계: 기본 구조
- Vite + React 프로젝트 생성
- Tailwind CSS 설정
- 기본 레이아웃 컴포넌트

### 2단계: 핵심 컴포넌트
- KPICard 컴포넌트
- FilterPanel 컴포넌트  
- VehicleTable 컴포넌트

### 3단계: 데이터 관리
- useAuctionData 훅
- useFilters 훅
- API 연동

### 4단계: 고급 기능
- 차트 컴포넌트 (Recharts)
- 모바일 카드 뷰
- 상세 팝업

### 5단계: 최적화
- 코드 분할
- 성능 최적화
- PWA 기능

## 🚀 기술 스택 확장

### 추천 라이브러리
- **상태 관리**: Zustand (간단한 경우) / Redux Toolkit (복잡한 경우)
- **데이터 페칭**: React Query (캐싱, 실시간 업데이트)
- **차트**: Recharts (React 친화적), Nivo (고급 기능)
- **폼**: React Hook Form (검증 최적화)
- **테스트**: Vitest + React Testing Library

### 성능 최적화
- React.memo (렌더링 최적화)
- useMemo, useCallback (계산 캐싱)
- 가상 스크롤 (대량 데이터)
- 코드 분할 (동적 import)

이 설계를 바탕으로 점진적으로 React 전환을 진행하면 현재 기능을 모두 유지하면서 더 나은 유지보수성과 확장성을 얻을 수 있습니다.
