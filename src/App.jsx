import React from 'react';
import Layout from './components/layout/Layout';  // ✅ default import

import DashboardPage from './pages/DashboardPage';
import { useAuctionData } from './hooks/useAuctionData';
import './styles/globals.css';

function App() {
  const { 
    data, 
    loading, 
    error, 
    kpis, 
    vehicles, 
    filters, 
    setFilters, 
    filteredVehicles,
    recommended 
  } = useAuctionData();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-gray-600">데이터 로딩에 실패했습니다</p>
          <p className="text-gray-500 text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <DashboardPage
        kpis={kpis}
        vehicles={filteredVehicles}
        recommended={recommended}
        filters={filters}
        onFilterChange={setFilters}
        totalCount={vehicles.length}
      />
    </Layout>
  );
}

export default App;
