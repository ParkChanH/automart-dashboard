import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import ModelPerformanceCard from './ModelPerformanceCard';
import VehicleSummaryCard from './VehicleSummaryCard';
import InstitutionInfoCard from './InstitutionInfoCard';
import ActionButtons from './ActionButtons';

const BidCandidateDetailPanel = ({
  vehicle,
  isOpen,
  onClose,
  position = 'right'
}) => {
  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !vehicle) return null;

  const panelClasses = `
    fixed bg-white rounded-lg shadow-2xl border border-gray-200 z-40
    ${position === 'right' 
      ? 'right-4 top-20 bottom-4 w-96 overflow-y-auto' 
      : 'left-4 right-4 bottom-4 h-96 overflow-y-auto'
    }
  `;

  return (
    <>
      {/* 오버레이 */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-25 z-30"
        onClick={onClose}
      />
      
      {/* 패널 */}
      <div className={panelClasses}>
        {/* 헤더 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              차량 상세 정보
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 내용 */}
        <div className="p-4 space-y-4">
          {/* 모델 성능 카드 */}
          <ModelPerformanceCard vehicle={vehicle} />
          
          {/* 차량 요약 카드 */}
          <VehicleSummaryCard vehicle={vehicle} />
          
          {/* 기관 정보 카드 */}
          <InstitutionInfoCard vehicle={vehicle} />
          
          {/* 액션 버튼 */}
          <ActionButtons vehicle={vehicle} />
        </div>
      </div>
    </>
  );
};

export default BidCandidateDetailPanel;
