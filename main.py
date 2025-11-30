import json
import time
from datetime import datetime
from scraper import AuctionScraper
import logging

# 로깅 설정 (scraper.py와 공유되지만 메인에서도 확인용)
logger = logging.getLogger(__name__)

def save_to_json(data, filename):
    """JSON 파일로 저장"""
    try:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        logger.info(f"Successfully saved data to {filename}")
    except Exception as e:
        logger.error(f"Failed to save JSON: {e}")

def main():
    scraper = AuctionScraper()
    
    results = {
        "scraping_date": datetime.now().isoformat(),
        "total_organizations": 0,
        "total_vehicles": 0,
        "organizations": []
    }
    
    # 1. 기관 목록 수집
    organizations = scraper.scrape_organizations()
    results["total_organizations"] = len(organizations)
    
    total_vehicles_count = 0
    
    # 2. 각 기관별 차량 수집
    # 2. 각 기관별 차량 수집 (전체 132개 기관)
    for i, org in enumerate(organizations):
        logger.info(f"Processing organization {i+1}/{len(organizations)}: {org['organization_name']} ({org['sub_organization']})")
        
        # 예의바른 크롤링을 위한 지연
        time.sleep(1)
        
        vehicles = scraper.scrape_auction_results(org['result_url'], bid_type=org.get('bid_type'))
        
        # 3. 각 차량별 상세 정보 수집
        for j, vehicle in enumerate(vehicles):
            if vehicle.get('detail_url'):
                # 상세 페이지 수집 전 지연
                time.sleep(0.5)
                details = scraper.scrape_vehicle_details(vehicle['detail_url'])
                vehicle.update(details)
                
        org['vehicles'] = vehicles
        total_vehicles_count += len(vehicles)
        results['organizations'].append(org)
        
        # 중간 저장 (선택사항, 데이터가 많을 경우 유용)
        # save_to_json(results, 'auction_results_partial.json')
    
    results["total_vehicles"] = total_vehicles_count
    
    # 최종 저장
    save_to_json(results, 'auction_results.json')
    logger.info("Scraping completed.")

if __name__ == "__main__":
    main()
