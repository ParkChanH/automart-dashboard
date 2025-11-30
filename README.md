# Automart Auction Scraper

한국 차량 경매 사이트(automart.co.kr)에서 경매 결과 정보를 자동으로 수집하고 JSON 형식으로 변환하는 시스템입니다.

## 주요 기능

- 경매 진행기관 목록 수집 (AJAX 기반)
- 각 기관별 낙찰 차량 정보 수집
- 차량 상세 정보 크롤링
- 수집된 데이터의 JSON 변환 및 저장

## 설치 방법

### 1. 가상환경 생성 (권장)
```bash
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

### 2. 패키지 설치
```bash
pip install -r requirements.txt
```

## 사용 방법

### 기본 실행
```bash
python3 main.py
```

실행 후 `auction_results.json` 파일이 생성됩니다.

### 테스트 실행
```bash
# 유틸리티 함수 단위 테스트
python3 -m unittest test_scraper.py
```

## 파일 구조

```
.
├── main.py              # 메인 실행 파일
├── scraper.py           # 스크래핑 로직
├── utils.py             # 유틸리티 함수
├── test_scraper.py      # 단위 테스트
├── requirements.txt     # 의존성 패키지
├── auction_results.json # 출력 결과 (실행 후 생성)
└── scraper.log          # 로그 파일 (실행 후 생성)
```

## 출력 데이터 구조

```json
{
  "scraping_date": "2025-11-30T02:19:06.523926",
  "total_organizations": 132,
  "total_vehicles": 500,
  "organizations": [
    {
      "organization_type": "검찰청/경찰청",
      "organization_name": "검찰청",
      "sub_organization": "서울중앙지방검찰청",
      "announcement_date": "2025-11-28",
      "announcement_time": "14:00",
      "total_vehicles": 1,
      "result_url": "...",
      "bid_type": "6",
      "vehicles": [
        {
          "sequence": 1,
          "license_plate": "214모6483",
          "vehicle_name": "재규어 XE 20d",
          "model_year": 2019,
          "transmission": "자동",
          "mileage": 75225,
          "winning_bid": 8890000,
          "bid_count": 31,
          "estimated_price": 6500000,
          "color": "흰색",
          "fuel_type": "경유",
          "storage_location": "오토마트 부산보관소",
          "images": ["..."]
        }
      ]
    }
  ]
}
```

## 주요 특징

### AJAX 기반 데이터 수집
- 기관 목록은 AJAX POST 요청으로 수집
- 동적으로 로드되는 콘텐츠 처리

### 예의바른 크롤링
- 요청 간 1초 지연 (기관별)
- 차량 상세 정보 수집 시 0.5초 지연
- User-Agent 설정

### 에러 처리
- 네트워크 오류 로깅
- 파싱 오류 시 해당 항목 스킵 후 계속 진행
- 상세 로그 파일 생성 (`scraper.log`)

## 기술 스택

- **Python 3.8+**
- **requests**: HTTP 요청
- **BeautifulSoup4**: HTML 파싱
- **lxml**: 파싱 엔진 (선택사항)

## 주의사항

### 법적 고려사항
- 웹사이트의 robots.txt 확인 필수
- 서비스 이용약관 준수
- 과도한 요청으로 서버 부하 방지
- 개인정보 처리 주의 (낙찰자 정보는 이미 마스킹됨)

### 기술적 제약
- 웹사이트 구조 변경 시 스크립트 수정 필요
- AJAX 엔드포인트 변경 가능성
- 세션 관리 필요시 추가 구현 필요

## 로그 확인

실행 중 로그는 콘솔과 `scraper.log` 파일에 기록됩니다.

```bash
tail -f scraper.log  # 실시간 로그 확인
```

## 문제 해결

### 0개의 기관이 수집되는 경우
- AJAX 엔드포인트 URL 확인
- POST 데이터 파라미터 확인
- 웹사이트 구조 변경 여부 확인

### 차량 상세 정보가 누락되는 경우
- 상세 페이지 HTML 구조 변경 확인
- CSS 셀렉터 업데이트 필요

## 확장 가능성

- 데이터베이스 저장 (SQLite, PostgreSQL)
- 스케줄링 (cron, APScheduler)
- 알림 기능 (이메일, 텔레그램)
- 데이터 분석 및 시각화
- REST API 제공

## 라이선스

이 프로젝트는 교육 및 개인 사용 목적으로 제공됩니다.
