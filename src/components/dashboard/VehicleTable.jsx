import React, { useState } from 'react';
import BidCandidateTable from './BidCandidateTable';
import BidCandidateDetailPanel from './BidCandidateDetailPanel';
import { TABLE_COLUMNS } from '../../utils/constants';

const VehicleTable = ({ vehicles, sortBy, sortOrder, onSort }) => {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [visibleColumns, setVisibleColumns] = useState(TABLE_COLUMNS.CORE);

  const handleRowSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
  };

  const handleClosePanel = () => {
    setSelectedVehicle(null);
  };

  const handleColumnToggle = (columnKey) => {
    setVisibleColumns(prev => {
      const isCurrentlyVisible = prev.some(col => col.key === columnKey);
      
      if (isCurrentlyVisible) {
        // 컬럼 제거 (차량명은 항상 유지)
        return prev.filter(col => col.key !== columnKey || col.key === 'vehicle_name');
      } else {
        // 컬럼 추가
        const columnToAdd = [...TABLE_COLUMNS.CORE, ...TABLE_COLUMNS.AUXILIARY]
          .find(col => col.key === columnKey);
        return columnToAdd ? [...prev, columnToAdd] : prev;
      }
    });
  };

  if (vehicles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🔍</div>
        <p className="text-gray-600">조건에 맞는 차량이 없습니다.</p>
        <p className="text-gray-500 text-sm mt-2">필터 조건을 조정해 보세요.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* 요약 테이블 */}
      <BidCandidateTable
        rows={vehicles}
        selectedId={selectedVehicle?.id || `${selectedVehicle?.vehicle_name}_${selectedVehicle?.license_plate}`}
        onSelectRow={handleRowSelect}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={onSort}
        visibleColumns={visibleColumns}
        onToggleColumns={handleColumnToggle}
        isModalOpen={!!selectedVehicle}
      />

      {/* 상세 패널 */}
      <BidCandidateDetailPanel
        vehicle={selectedVehicle}
        isOpen={!!selectedVehicle}
        onClose={handleClosePanel}
        position="right"
      />
    </div>
  );
};

export default VehicleTable;
