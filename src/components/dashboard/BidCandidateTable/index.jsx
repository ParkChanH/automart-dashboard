import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';
import BidCandidateRow from './BidCandidateRow';
import { TABLE_COLUMNS } from '../../../utils/constants';

const BidCandidateTable = ({
  rows,
  selectedId,
  onSelectRow,
  sortBy,
  sortOrder,
  onSort,
  visibleColumns = TABLE_COLUMNS.CORE,
  onToggleColumns,
  isModalOpen = false // 모달 열림 상태 추가
}) => {
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // 전역 키보드 이벤트 핸들러
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 모달이 열려있으면 키보드 이벤트 무시
      if (isModalOpen) return;
      
      // 선택된 행이 없으면 무시
      if (selectedId === null || focusedIndex === -1) return;
      
      const selectedRow = rows[focusedIndex];
      if (!selectedRow) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (focusedIndex > 0) {
            const newIndex = focusedIndex - 1;
            setFocusedIndex(newIndex);
            onSelectRow(rows[newIndex]);
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (focusedIndex < rows.length - 1) {
            const newIndex = focusedIndex + 1;
            setFocusedIndex(newIndex);
            onSelectRow(rows[newIndex]);
          }
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          // 상세 패널 열기
          break;
        case 'c':
        case 'C':
          e.preventDefault();
          // 컬럼 토글 메뉴 열기
          setShowColumnMenu(!showColumnMenu);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, focusedIndex, rows, onSelectRow, showColumnMenu, isModalOpen]);

  // 선택된 행의 인덱스 업데이트
  useEffect(() => {
    if (selectedId) {
      const index = rows.findIndex(row => 
        (row.id || `${row.vehicle_name}_${row.license_plate}`) === selectedId
      );
      setFocusedIndex(index);
    } else {
      setFocusedIndex(-1);
    }
  }, [selectedId, rows]);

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
      {/* 단축키 가이드 */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <div className="text-sm font-semibold text-blue-800">⌨️ 키보드 단축키</div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white rounded border border-blue-300">↑↓</kbd>
            <span className="text-blue-700">행 이동</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white rounded border border-blue-300">W</kbd>
            <span className="text-blue-700">관심 추가</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white rounded border border-blue-300">S</kbd>
            <span className="text-blue-700">시뮬레이션</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white rounded border border-blue-300">O</kbd>
            <span className="text-blue-700">원본 페이지</span>
          </div>
        </div>
      </div>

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
          <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-700 mb-2">표시할 컬럼 선택</div>
              {TABLE_COLUMNS.ALL.map(col => (
                <label key={col.key} className="flex items-center gap-2 p-1 hover:bg-gray-50 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={visibleColumns.some(c => c.key === col.key)}
                    onChange={() => onToggleColumns && onToggleColumns(col.key)}
                    className="rounded text-blue-600"
                  />
                  <span className="text-sm text-gray-700">{col.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {visibleColumns.map(column => (
                <th 
                  key={column.key}
                  className={`py-2 px-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider align-middle ${
                    column.key === 'winning_bid' || column.key === 'estimated_price' || 
                    column.key === 'error_rate' || column.key === 'bid_count' ? 'text-right' : 
                    column.key === 'status' ? 'text-center' : 'text-left'
                  }`}
                  style={{ minWidth: column.minWidth }}
                >
                  <button
                    onClick={() => handleSort(column.key)}
                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                  >
                    {column.label}
                    {getSortIcon(column.key)}
                  </button>
                </th>
              ))}
              <th className="py-2 px-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider align-middle min-w-[120px]">
                액션
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <BidCandidateRow
                key={row.id || `${row.vehicle_name}_${row.license_plate}_${index}`}
                vehicle={row}
                columns={visibleColumns}
                isSelected={selectedId === (row.id || `${row.vehicle_name}_${row.license_plate}`)}
                onClick={() => onSelectRow && onSelectRow(row)}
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
