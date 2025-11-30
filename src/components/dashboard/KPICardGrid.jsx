import React from 'react';
import KPICard from './KPICard';
import { 
  Car, 
  DollarSign, 
  Users, 
  TrendingUp, 
  Target,
  Clock
} from 'lucide-react';

const KPICardGrid = ({ kpis }) => {
  const kpiConfigs = [
    {
      title: '총 분석 차량',
      value: kpis.totalVehicles,
      subtitle: '낙찰 데이터 기준',
      icon: <Car />,
      color: 'blue',
      trend: 12,
      trendValue: '+12%'
    },
    {
      title: '평균 낙찰가',
      value: kpis.avgPrice,
      subtitle: '전체 차량 평균',
      icon: <DollarSign />,
      color: 'green',
      trend: -3,
      trendValue: '-3%'
    },
    {
      title: '평균 경쟁률',
      value: kpis.avgCompetition.toFixed(1),
      subtitle: '차량당 평균',
      icon: <Users />,
      color: 'yellow',
      trend: 5,
      trendValue: '+5%'
    },
    {
      title: '기회 차량',
      value: kpis.opportunityVehicles,
      subtitle: '저평가+저경쟁',
      icon: <Target />,
      color: 'purple',
      trend: 8,
      trendValue: '+8%'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {kpiConfigs.map((kpi, index) => (
        <KPICard key={index} {...kpi} />
      ))}
    </div>
  );
};

export default KPICardGrid;
