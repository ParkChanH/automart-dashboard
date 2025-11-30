import React, { useState } from 'react';
import { ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';
import BidCandidateRow from './BidCandidateRow';
import { TABLE_COLUMNS } from '../../utils/constants';

const BidCandidateTable = ({
  rows,
  selectedId,
  onSelectRow,
  sortBy,
  sortOrder,
  onSort,
  visibleColumns = TABLE_COLUMNS.CORE,
  onToggleColumns
}) => {
  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  const handleSort = (field) => {
    if (onSort) {
      onSort(field);
    }
  };

  const handleRowClick = (vehicle) => {
    if (onSelectRow) {
      onSelectRow(vehicle);
    }
  };

  if (!rows || rows.length === 0) {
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
      {/* 컬럼 토글 메뉴 */}
      <div className="absolute top-0 right-0 z-10">
        <button
          onClick={() => setShowColumnMenu(!showColumnMenu)}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          title="컬럼 설정"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
        
        {showColumnMenu && (
          <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100">
              표시할 컬럼 선택
            </div>
            {TABLE_COLUMNS.CORE.map((column) => (
              <label key={column.key} className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={visibleColumns.some(col => col.key === column.key)}
                  onChange={() => onToggleColumns && onToggleColumns(column.key)}
                  className="mr-2"
                  disabled={column.key === 'vehicle_name'} // 차량명은 항상 표시
                />
                <span className="text-sm text-gray-700">{column.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* 헤더 */}
          <thead>
            <tr className="border-b-2 border-gray-200 bg-gray-50">
              {visibleColumns.map((column) => (
                <th
                  key={column.key}
                  onClick={() => column.sortable && handleSort(column.key)}
                  className={`py-4 px-4 font-bold text-gray-800 ${
                    column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                  } ${column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left'}`}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.label}</span>
                    {column.sortable && getSortIcon(column.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* 바디 */}
          <tbody>
            {rows.map((vehicle, index) => (
              <BidCandidateRow
                key={`${vehicle.id || 'vehicle'}_${index}`}
                vehicle={vehicle}
                columns={visibleColumns}
                isSelected={selectedId === (vehicle.id || `${vehicle.vehicle_name}_${index}`)}
                onClick={() => handleRowClick(vehicle)}
                isEven={index % 2 === 0}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BidCandidateTable;
