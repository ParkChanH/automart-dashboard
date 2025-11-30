import React, { useState } from 'react';
import { X, Star, TrendingUp, TrendingDown, Minus, Calculator, Copy, ExternalLink, Clock, Users, DollarSign, Target, AlertCircle, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import PriceText from '../atoms/PriceText';
import Badge from '../atoms/Badge';
import StatCard from '../atoms/StatCard';
import IconButton from '../atoms/IconButton';
import { useVehicleCalculations } from '../../hooks/useVehicleCalculations';

const VehicleDetailModal = ({ vehicle, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  
  // Hook은 항상 최상위에서 호출해야 함
  const { estimatedProfit, competitionLevel, priceLevel } = useVehicleCalculations(vehicle);
  
  // 키보드 이벤트 처리
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      
      // ESC 키로 모달 닫기
      if (e.key === 'Escape') {
        if (selectedImageIndex !== null) {
          setSelectedImageIndex(null);
        } else {
          onClose();
        }
      }
      
      // 이미지 슬라이드 키보드 네비게이션
      if (selectedImageIndex !== null && vehicle && vehicle.images) {
        if (e.key === 'ArrowLeft' && selectedImageIndex > 0) {
          setSelectedImageIndex(selectedImageIndex - 1);
        } else if (e.key === 'ArrowRight' && selectedImageIndex < vehicle.images.length - 1) {
          setSelectedImageIndex(selectedImageIndex + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, selectedImageIndex, vehicle]);
  
  if (!isOpen || !vehicle) return null;

  const handleCopyVehicleInfo = () => {
    const info = `${vehicle.vehicle_name} (${vehicle.model_year}년) - ${vehicle.license_plate} - ${formatPrice(vehicle.winning_bid)}`;
    navigator.clipboard.writeText(info);
  };

  const formatPrice = (price) => {
    if (!price || price === 0) return '0원';
    return `${(price / 10000).toFixed(0)}만원`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* 오버레이 */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* 모달 */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl flex flex-col" style={{ height: '90vh', maxHeight: '90vh' }}>
          
          {/* 헤더 */}
          <div className="flex-shrink-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{vehicle.vehicle_name}</h2>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>{vehicle.model_year}년식 • {vehicle.license_plate}</div>
                      <div>{vehicle.organization_name} • {vehicle.announcement}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <IconButton
                  icon={IconButton.Icons.Copy}
                  onClick={handleCopyVehicleInfo}
                  tooltip="차량 정보 복사"
                />
                <IconButton
                  icon={IconButton.Icons.Star}
                  tooltip="관심 목록 추가"
                  variant="warning"
                />
                <IconButton
                  icon={IconButton.Icons.X}
                  onClick={onClose}
                  tooltip="닫기"
                />
              </div>
            </div>
          </div>

          {/* 내용 - 2컬럼 그리드 레이아웃 */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 좌측: 메인 정보 영역 (2/3) */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* 핵심 의사결정 요약 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard
                      title="낙찰가"
                      value={<PriceText price={vehicle.winning_bid} size="lg" />}
                      variant="blue"
                      icon={StatCard.Icons.DollarSign}
                    />
                    
                    <StatCard
                      title="모델 기준가"
                      value={<PriceText price={vehicle.estimated_price || 0} size="lg" />}
                      variant="green"
                      icon={StatCard.Icons.Target}
                      subtitle="당시 예측된 적정가"
                    />
                    
                    <StatCard
                      title="예측 오차율"
                      value={`${estimatedProfit > 0 ? '+' : ''}${estimatedProfit.toFixed(1)}%`}
                      variant={Math.abs(estimatedProfit) <= 5 ? 'success' : Math.abs(estimatedProfit) <= 10 ? 'warning' : 'danger'}
                      icon={StatCard.Icons.TrendingUp}
                      subtitle="실제 vs 모델 기준가"
                    />
                    
                    <StatCard
                      title="경쟁률"
                      value={`${vehicle.bid_count}건`}
                      subtitle={competitionLevel}
                      variant="orange"
                      icon={StatCard.Icons.Users}
                    />
                  </div>

                  {/* 모델 성능 사후 분석 카드 */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    {/* 카드 헤더 */}
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">모델 성능 사후 분석</h3>
                        <p className="text-sm text-gray-600 mt-1">이 차량에 대한 모델 예측 정확도</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={
                            Math.abs(estimatedProfit) <= 5 ? 'success' :
                            Math.abs(estimatedProfit) <= 10 ? 'warning' :
                            'danger'
                          }
                          size="sm"
                        >
                          예측 정확도: {Math.abs(estimatedProfit) <= 5 ? '높음' : Math.abs(estimatedProfit) <= 10 ? '보통' : '낮음'}
                        </Badge>
                        <IconButton
                          icon={AlertCircle}
                          tooltip="모델 기준가: 모델이 이 차량을 얼마에 낙찰될 것으로 보았는지 나타내는 값입니다. 오차율: (실제 – 모델 기준가) / 모델 기준가"
                          variant="default"
                          size="sm"
                        />
                      </div>
                    </div>

                    {/* 핵심 수치 비교 */}
                    <div className="space-y-4 mb-6">
                      {/* 실제 낙찰가 (Primary) */}
                      <div className="flex justify-between items-center py-3 bg-blue-50 px-4 rounded-lg border border-blue-200">
                        <span className="text-sm font-medium text-blue-900">실제 낙찰가</span>
                        <span className="text-xl font-bold text-blue-900">
                          <PriceText price={vehicle.winning_bid} showCurrency={false} />
                        </span>
                      </div>

                      {/* 모델 기준가 (Secondary) */}
                      <div className="flex justify-between items-center py-3 bg-gray-50 px-4 rounded-lg border border-gray-200">
                        <span className="text-sm font-medium text-gray-700">모델 기준가</span>
                        <span className="text-lg font-semibold text-gray-700">
                          <PriceText price={vehicle.estimated_price || 0} showCurrency={false} />
                        </span>
                      </div>

                      {/* 오차율 (강조) */}
                      <div className={`flex justify-between items-center py-3 px-4 rounded-lg border ${
                        Math.abs(estimatedProfit) <= 5 ? 'bg-green-50 border-green-200' :
                        Math.abs(estimatedProfit) <= 10 ? 'bg-yellow-50 border-yellow-200' :
                        'bg-red-50 border-red-200'
                      }`}>
                        <span className={`text-sm font-medium ${
                          Math.abs(estimatedProfit) <= 5 ? 'text-green-900' :
                          Math.abs(estimatedProfit) <= 10 ? 'text-yellow-900' :
                          'text-red-900'
                        }`}>
                          오차율
                        </span>
                        <span className={`text-xl font-bold ${
                          Math.abs(estimatedProfit) <= 5 ? 'text-green-600' :
                          Math.abs(estimatedProfit) <= 10 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {estimatedProfit > 0 ? '+' : ''}{estimatedProfit.toFixed(1)}%
                          <span className={`text-sm font-normal ml-2 ${
                            Math.abs(estimatedProfit) <= 5 ? 'text-green-700' :
                            Math.abs(estimatedProfit) <= 10 ? 'text-yellow-700' :
                            'text-red-700'
                          }`}>
                            (실제 {estimatedProfit > 0 ? '>' : '<'} 모델)
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* 해석 문장 */}
                    <div className={`p-4 rounded-lg ${
                      Math.abs(estimatedProfit) <= 5 ? 'bg-green-100 border border-green-200' :
                      Math.abs(estimatedProfit) <= 10 ? 'bg-yellow-100 border border-yellow-200' :
                      'bg-red-100 border border-red-200'
                    }`}>
                      <p className={`text-sm ${
                        Math.abs(estimatedProfit) <= 5 ? 'text-green-800' :
                        Math.abs(estimatedProfit) <= 10 ? 'text-yellow-800' :
                        'text-red-800'
                      }`}>
                        {estimatedProfit > 0 
                          ? `모델이 실제보다 ${Math.abs(estimatedProfit).toFixed(1)}% 낮게 예측했습니다.`
                          : `모델이 실제보다 ${Math.abs(estimatedProfit).toFixed(1)}% 높게 예측했습니다.`
                        }
                      </p>
                    </div>

                    {/* 시각화 바 */}
                    <div className="mt-6">
                      <div className="text-sm text-gray-600 mb-2">가격 비교 시각화</div>
                      <div className="relative h-20 bg-gray-100 rounded-lg overflow-hidden">
                        {/* 그리드 배경 */}
                        <div className="absolute inset-0 flex flex-col justify-between">
                          {[0, 25, 50, 75, 100].map((percent) => (
                            <div key={percent} className="h-px bg-gray-300 opacity-30" />
                          ))}
                        </div>
                        
                        {/* 최대 금액 계산 */}
                        {(() => {
                          const maxPrice = Math.max(vehicle.winning_bid, vehicle.estimated_price || 0);
                          const modelPercent = (vehicle.estimated_price || 0) / maxPrice * 100;
                          const actualPercent = vehicle.winning_bid / maxPrice * 100;
                          
                          return (
                            <>
                              {/* 모델 기준가 바 */}
                              <div 
                                className="absolute top-0 h-full bg-blue-400 opacity-40 transition-all duration-300 hover:opacity-60 cursor-pointer group"
                                style={{ 
                                  width: `${Math.max(5, Math.min(95, modelPercent))}%` 
                                }}
                                title={`모델 기준가: ${formatPrice(vehicle.estimated_price || 0)}`}
                              >
                                {/* 모델 기준가 툴팁 */}
                                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                  모델 기준가: {formatPrice(vehicle.estimated_price || 0)}
                                </div>
                              </div>
                              
                              {/* 실제 낙찰가 마커 */}
                              <div 
                                className="absolute top-0 h-full w-1 bg-red-600 cursor-pointer group"
                                style={{ left: `${actualPercent}%` }}
                                title={`실제 낙찰가: ${formatPrice(vehicle.winning_bid)}`}
                              >
                                {/* 실제 낙찰가 툴팁 */}
                                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                  실제 낙찰가: {formatPrice(vehicle.winning_bid)}
                                </div>
                                {/* 수직선 */}
                                <div className="absolute top-0 bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 bg-red-600" />
                              </div>
                              
                              {/* 적정가 기준선 (모델 기준가 위치) */}
                              <div 
                                className="absolute top-0 bottom-0 w-0.5 bg-green-500 opacity-70"
                                style={{ 
                                  left: `${modelPercent}%` 
                                }}
                              >
                                {/* 적정가 라벨 */}
                                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-green-500 text-white text-xs px-2 py-0.5 rounded">
                                  적정가
                                </div>
                              </div>
                              
                              {/* 하단 금액 라벨 */}
                              <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 pb-1">
                                <span className="text-xs text-gray-600">0원</span>
                                <span className="text-xs text-gray-600">{formatPrice(Math.round(maxPrice * 0.25))}</span>
                                <span className="text-xs text-gray-600">{formatPrice(Math.round(maxPrice * 0.5))}</span>
                                <span className="text-xs text-gray-600">{formatPrice(Math.round(maxPrice * 0.75))}</span>
                                <span className="text-xs text-gray-600">{formatPrice(maxPrice)}</span>
                              </div>
                              
                              {/* 오차율 표시 */}
                              <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded shadow-sm border border-gray-200">
                                <span className={`text-xs font-medium ${
                                  Math.abs(estimatedProfit) <= 5 ? 'text-green-600' :
                                  Math.abs(estimatedProfit) <= 10 ? 'text-yellow-600' :
                                  'text-red-600'
                                }`}>
                                  오차: {estimatedProfit > 0 ? '+' : ''}{estimatedProfit.toFixed(1)}%
                                </span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                      
                      {/* 범례 */}
                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 bg-blue-400 opacity-40 rounded"></div>
                          <span>모델 기준가</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 bg-red-600 rounded"></div>
                          <span>실제 낙찰가</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-0.5 h-3 bg-green-500"></div>
                          <span>적정가 기준선</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 차량 상세 정보 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">차량 정보</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">연식</span>
                          <span className="text-sm font-medium">{vehicle.model_year}년</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">주행거리</span>
                          <span className="text-sm font-medium">{(vehicle.mileage / 10000).toFixed(1)}만km</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">연료타입</span>
                          <span className="text-sm font-medium">{vehicle.fuel_type}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">변속기</span>
                          <span className="text-sm font-medium">{vehicle.transmission}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">색상</span>
                          <span className="text-sm font-medium">{vehicle.color}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">보관소</span>
                          <span className="text-sm font-medium">{vehicle.storage_location}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">경매 정보</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">기관</span>
                          <span className="text-sm font-medium">{vehicle.organization_name}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">차량번호</span>
                          <span className="text-sm font-medium">{vehicle.license_plate}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">발표일</span>
                          <span className="text-sm font-medium">{vehicle.announcement}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">입찰 건수</span>
                          <span className="text-sm font-medium">{vehicle.bid_count}건</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">낙찰자</span>
                          <span className="text-sm font-medium">{vehicle.winner_info}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 이미지 섹션 (있을 경우) */}
                  {vehicle.images && vehicle.images.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">차량 이미지</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {vehicle.images.slice(0, 3).map((image, index) => (
                          <div 
                            key={index} 
                            className="aspect-video bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow relative group"
                            onClick={() => {
                              console.log('Image clicked:', index, image);
                              setSelectedImageIndex(index);
                            }}
                          >
                            <img
                              src={image}
                              alt={`${vehicle.vehicle_name} 이미지 ${index + 1}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                              onClick={(e) => {
                                e.stopPropagation();
                                console.log('Image img clicked:', index, image);
                                setSelectedImageIndex(index);
                              }}
                            />
                            {/* 이미지 인덱스 표시 */}
                            <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                              {index + 1}/{vehicle.images.length}
                            </div>
                            {/* 확대 아이콘 */}
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all">
                              <div className="transform scale-0 group-hover:scale-100 transition-transform">
                                <Maximize2 className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {vehicle.images.length > 3 && (
                        <div className="text-center mt-2">
                          <button
                            onClick={() => {
                              console.log('All images button clicked');
                              setSelectedImageIndex(0);
                            }}
                            className="text-sm text-blue-600 hover:text-blue-700"
                          >
                            모든 이미지 보기 ({vehicle.images.length}장)
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 우측: 액션 패널 (1/3) */}
                <div className="lg:col-span-1">
                  <div className="sticky top-6 space-y-4">
                    {/* 패널 헤더 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">분석 액션</h3>
                      <p className="text-sm text-gray-600">이 차량의 낙찰 결과 분석</p>
                    </div>

                    {/* 원본 페이지 버튼 - 항상 상단에 표시 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <a
                        href={vehicle.full_detail_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        경매 원본 보기
                      </a>
                    </div>

                    {/* 유사 차량 분석 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">유사 차량 분석</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            비교 기준
                          </label>
                          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                            <option>유사 스펙</option>
                            <option>동일 기관</option>
                            <option>비슷한 가격대</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            평균 오차율
                          </label>
                          <div className="text-lg font-bold text-blue-600">
                            ±{Math.abs(estimatedProfit * 0.8).toFixed(1)}%
                          </div>
                        </div>
                        <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          <Calculator className="w-4 h-4" />
                          상세 분석 보기
                        </button>
                      </div>
                    </div>

                    {/* 관심 목록 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                        <Star className="w-4 h-4" />
                        분석 케이스 저장
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 이미지 슬라이드 모달 */}
      {(() => {
        console.log('Slide modal check:', selectedImageIndex, vehicle?.images);
        return selectedImageIndex !== null && vehicle && vehicle.images;
      })() && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-90">
          <div className="relative w-full max-w-6xl h-[90vh] flex flex-col">
            {/* 슬라이드 헤더 */}
            <div className="flex items-center justify-between p-4 bg-black bg-opacity-50 text-white">
              <div className="flex items-center gap-4">
                <h4 className="font-medium">{vehicle.vehicle_name}</h4>
                <span className="text-sm bg-white bg-opacity-20 px-2 py-1 rounded">
                  {selectedImageIndex + 1} / {vehicle.images.length}
                </span>
              </div>
              <button
                onClick={() => {
                  console.log('Close slide modal');
                  setSelectedImageIndex(null);
                }}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* 슬라이드 내용 */}
            <div className="flex-1 flex items-center justify-center relative">
              {/* 이전 버튼 */}
              {selectedImageIndex > 0 && (
                <button
                  onClick={() => setSelectedImageIndex(selectedImageIndex - 1)}
                  className="absolute left-4 p-3 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full transition-all"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              
              {/* 이미지 */}
              <img
                src={vehicle.images[selectedImageIndex]}
                alt={`${vehicle.vehicle_name} 이미지 ${selectedImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
              
              {/* 다음 버튼 */}
              {selectedImageIndex < vehicle.images.length - 1 && (
                <button
                  onClick={() => setSelectedImageIndex(selectedImageIndex + 1)}
                  className="absolute right-4 p-3 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full transition-all"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>
            
            {/* 슬라이드 하단 */}
            <div className="p-4 bg-black bg-opacity-50">
              {/* 썸네일 네비게이션 */}
              <div className="flex items-center justify-center gap-2 mb-3">
                {vehicle.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === selectedImageIndex 
                        ? 'bg-white w-8' 
                        : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                    }`}
                  />
                ))}
              </div>
              
              {/* 단축키 안내 */}
              <div className="flex items-center justify-center text-xs text-gray-400 gap-4">
                <span>← → 이미지 네비게이션</span>
                <span>ESC 닫기</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleDetailModal;
