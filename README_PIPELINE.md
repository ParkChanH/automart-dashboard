# 오토마트 경매 데이터 파이프라인

크롤링 + 통계 분석 + 캐싱을 한 번에 실행하는 자동화 스크립트입니다.

## 기능

- **자동 크롤링**: 오토마트 경매 데이터 수집
- **통계 분석**: 가격, 경쟁률, 기관별 통계 생성
- **스마트 캐싱**: 중복 데이터 캐시 처리 (1일 보관)
- **프론트엔드 연동**: React 대시보드용 데이터 자동 업데이트

## 설치

```bash
pip install -r requirements.txt
```

## 실행 방법

### 1. 전체 파이프라인 실행 (기본)
```bash
python run_pipeline.py
```

### 2. 캐시 무시하고 새로 크롤링
```bash
python run_pipeline.py --force-refresh
```

### 3. 통계 분석만 실행 (기존 데이터 사용)
```bash
python run_pipeline.py --stats-only
```

### 4. 캐시 전체 삭제
```bash
python run_pipeline.py --clear-cache
```

## 캐시 전략

- **키 생성**: 날짜 + 데이터 해시 기반
- **만료 기간**: 1일 자동 만료
- **저장 위치**: `cache/` 디렉토리
- **자동 정리**: 실행 시 만료된 캐시 자동 삭제

### 캐시 키 예시
- 크롤링: `scraping_2025-11-30`
- 분석: `analysis_2025-11-30_a1b2c3d4`

## 출력 파일

### 크롤링 결과
- `output/auction_results_YYYYMMDD_HHMMSS.json`
- `public/auction_results.json` (프론트엔드용)

### 통계 결과  
- `output/auction_statistics_YYYYMMDD_HHMMSS.json`
- `public/auction_statistics.json` (프론트엔드용)

### 로그 파일
- `pipeline.log`
- `scraper.log`

## 실행 예시

```bash
$ python run_pipeline.py
==================================================
Starting Auction Pipeline
==================================================
2025-11-30 12:00:00 - INFO - Cache hit for key: scraping_2025-11-30
2025-11-30 12:00:01 - INFO - Cache hit for key: analysis_2025-11-30_a1b2c3d4
2025-11-30 12:00:02 - INFO - Frontend data updated successfully
==================================================
Pipeline completed successfully!
Execution time: 2.34 seconds
Organizations: 132
Vehicles: 1338
==================================================

==================================================
EXECUTION SUMMARY
==================================================
Execution Time: 2.34 seconds
Total Organizations: 132
Total Vehicles: 1338
Scraping Date: 2025-11-30T02:47:56.120290
Cache Files: 2
==================================================
```

## 스케줄링 (권장)

### crontab 설정 (매일 오전 9시 실행)
```bash
# crontab -e
0 9 * * * cd /path/to/automart && python run_pipeline.py >> logs/cron.log 2>&1
```

### systemd 서비스 (Linux)
```ini
# /etc/systemd/system/automart-pipeline.service
[Unit]
Description=Automart Auction Pipeline
After=network.target

[Service]
Type=oneshot
User=automart
WorkingDirectory=/path/to/automart
ExecStart=/usr/bin/python3 run_pipeline.py
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

```bash
# 서비스 등록 및 활성화
sudo systemctl enable automart-pipeline.service
sudo systemctl start automart-pipeline.timer
```

## 트러블슈팅

### 1. 크롤링 실패
```bash
# 네트워크 확인
ping automart.co.kr

# 캐시 삭제 후 재시도
python run_pipeline.py --clear-cache --force-refresh
```

### 2. 메모리 부족
```bash
# 캐시 정리
python run_pipeline.py --clear-cache

# 로그 파일 삭제
rm -f *.log
```

### 3. 권한 오류
```bash
# 디렉토리 권한 확인
chmod 755 cache output
```

## 모니터링

### 실행 상태 확인
```bash
# 최신 로그
tail -f pipeline.log

# 캐시 상태
ls -la cache/

# 출력 파일
ls -la output/
```

### 성능 지표
- 평균 실행 시간: 2-5초 (캐시 히트 시)
- 신규 크롤링 시간: 30-60초
- 캐시 크기: 1-5MB (일일)

## 개발

### 테스트 실행
```bash
# 개발 모드 (강제 새로고침)
python run_pipeline.py --force-refresh

# 통계만 테스트
python run_pipeline.py --stats-only
```

### 캐시 디버깅
```python
from run_pipeline import CacheManager
cache = CacheManager()
cache.clear_expired()  # 만료된 캐시 정리
```

## 연동

### React 대시보드
- `public/auction_results.json` 자동 업데이트
- `public/auction_statistics.json` 자동 업데이트
- 실시간 데이터 반영 (새로고침 필요)

### API 연동
```python
# 외부 API에서 데이터 가져오기
from run_pipeline import AuctionPipeline
pipeline = AuctionPipeline()
data = pipeline.run_scraper()
stats = pipeline.run_analysis(data)
```

## 주의사항

1. **서버 부하**: 과도한 실행은 서버에 부하를 줄 수 있음
2. **캐시 관리**: 정기적으로 캐시 정리 필요
3. **오류 처리**: 네트워크 오류 시 재시도 로직 포함
4. **데이터 백업**: 중요한 데이터는 백업 필요
