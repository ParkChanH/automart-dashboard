import React, { useState } from 'react';
import { Star, BarChart3, ExternalLink, Calculator, Download } from 'lucide-react';

const ActionButtons = ({ vehicle }) => {
  const [isWatched, setIsWatched] = useState(false);

  const handleWatchlistToggle = () => {
    setIsWatched(!isWatched);
    // TODO: 관심 목록 API 호출
    console.log('Toggle watchlist:', vehicle.id);
  };

  const handleSimulation = () => {
    // TODO: 입찰 시뮬레이션 모달 열기
    console.log('Show simulation:', vehicle);
  };

  const handleOriginalPage = () => {
    if (vehicle.full_detail_url) {
      window.open(vehicle.full_detail_url, '_blank');
    }
  };

  const handleExportData = () => {
    // TODO: 데이터 내보내기
    console.log('Export data:', vehicle);
  };

  const handleAnalysis = () => {
    // TODO: 상세 분석 모달 열기
    console.log('Show analysis:', vehicle);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-orange-50 rounded-lg">
          <Calculator className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">분석 액션</h3>
          <p className="text-xs text-gray-500">추가 분석 및 관리 기능</p>
        </div>
      </div>

      {/* 액션 버튼 그리드 */}
      <div className="grid grid-cols-2 gap-3">
        {/* 관심 목록 */}
        <button
          onClick={handleWatchlistToggle}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isWatched 
              ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Star className={`w-4 h-4 ${isWatched ? 'fill-current' : ''}`} />
          {isWatched ? '관심 해제' : '관심 추가'}
        </button>

        {/* 입찰 시뮬레이션 */}
        <button
          onClick={handleSimulation}
          className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
        >
          <BarChart3 className="w-4 h-4" />
          시뮬레이션
        </button>

        {/* 상세 분석 */}
        <button
          onClick={handleAnalysis}
          className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-200 transition-colors"
        >
          <Calculator className="w-4 h-4" />
          상세 분석
        </button>

        {/* 원본 페이지 */}
        <button
          onClick={handleOriginalPage}
          disabled={!vehicle.full_detail_url}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            vehicle.full_detail_url 
              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
              : 'bg-gray-50 text-gray-400 cursor-not-allowed'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          원본 페이지
        </button>
      </div>

      {/* 데이터 내보내기 */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <button
          onClick={handleExportData}
          className="flex items-center gap-2 w-full px-3 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
        >
          <Download className="w-4 h-4" />
          데이터 내보내기
        </button>
      </div>
    </div>
  );
};

export default ActionButtons;
