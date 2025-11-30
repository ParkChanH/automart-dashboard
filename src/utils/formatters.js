// 데이터 포맷팅 유틸리티 함수

export const formatPrice = (price) => {
  if (!price || price === 0) return '0원';
  return `${(price / 10000).toFixed(1)}만원`;
};

export const formatMileage = (mileage) => {
  return mileage ? `${mileage.toLocaleString('ko-KR')}km` : '0km';
};

export const formatPercent = (value, decimals = 1) => {
  if (!value && value !== 0) return '0%';
  return `${value > 0 ? '+' : ''}${value.toFixed(decimals)}%`;
};

export const formatNumber = (num) => {
  return num ? num.toLocaleString('ko-KR') : '0';
};

export const formatYear = (year) => {
  return year ? `${year}년` : '알 수 없음';
};

export const truncateText = (text, maxLength = 20) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};
