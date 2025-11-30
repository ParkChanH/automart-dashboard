#!/usr/bin/env python3
"""
오토마트 경매 데이터 파이프라인
크롤링 + 통계 분석 + 캐싱 한 번에 실행
"""

import json
import hashlib
import os
import time
import logging
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, Any, Optional

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('pipeline.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class CacheManager:
    """파일 기반 캐시 관리자"""
    
    def __init__(self, cache_dir: str = 'cache'):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(exist_ok=True)
        self.cache_expiry_days = 1  # 1일 후 만료
        
    def _get_cache_path(self, key: str) -> Path:
        """캐시 파일 경로 생성"""
        hash_key = hashlib.md5(key.encode()).hexdigest()
        return self.cache_dir / f"{hash_key}.json"
    
    def _is_expired(self, cache_path: Path) -> bool:
        """캐시 만료 확인"""
        if not cache_path.exists():
            return True
        
        file_time = datetime.fromtimestamp(cache_path.stat().st_mtime)
        expiry_time = datetime.now() - timedelta(days=self.cache_expiry_days)
        
        return file_time < expiry_time
    
    def get(self, key: str) -> Optional[Dict[Any, Any]]:
        """캐시에서 데이터 가져오기"""
        cache_path = self._get_cache_path(key)
        
        if self._is_expired(cache_path):
            logger.info(f"Cache expired or not found for key: {key}")
            return None
        
        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                logger.info(f"Cache hit for key: {key}")
                return data
        except Exception as e:
            logger.error(f"Error reading cache {key}: {e}")
            return None
    
    def set(self, key: str, data: Dict[Any, Any]) -> None:
        """캐시에 데이터 저장"""
        cache_path = self._get_cache_path(key)
        
        try:
            with open(cache_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            logger.info(f"Cache saved for key: {key}")
        except Exception as e:
            logger.error(f"Error saving cache {key}: {e}")
    
    def clear_expired(self) -> None:
        """만료된 캐시 정리"""
        for cache_file in self.cache_dir.glob('*.json'):
            if self._is_expired(cache_file):
                cache_file.unlink()
                logger.info(f"Deleted expired cache: {cache_file}")

class AuctionPipeline:
    """경매 데이터 파이프라인"""
    
    def __init__(self):
        self.cache = CacheManager()
        self.output_dir = Path('output')
        self.output_dir.mkdir(exist_ok=True)
        
    def run_scraper(self) -> Dict[Any, Any]:
        """크롤링 실행"""
        cache_key = f"scraping_{datetime.now().strftime('%Y-%m-%d')}"
        
        # 캐시 확인
        cached_data = self.cache.get(cache_key)
        if cached_data:
            return cached_data
        
        logger.info("Starting web scraping...")
        
        try:
            # main.py의 완전한 크롤링 실행
            import main
            main.main()  # 이 함수가 auction_results.json에 완전한 데이터 저장
            
            # 저장된 데이터 로드
            with open('auction_results.json', 'r', encoding='utf-8') as f:
                all_data = json.load(f)
            
            # 메타데이터 추가
            all_data['scraping_date'] = datetime.now().isoformat()
            all_data['pipeline_version'] = '1.0'
            
            # 캐시 저장
            self.cache.set(cache_key, all_data)
            
            # 파일 저장
            output_file = self.output_dir / f'auction_results_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(all_data, f, ensure_ascii=False, indent=2)
            
            logger.info(f"Scraping completed. Data saved to {output_file}")
            return all_data
            
        except Exception as e:
            logger.error(f"Scraping failed: {e}")
            raise
    
    def run_analysis(self, auction_data: Dict[Any, Any]) -> Dict[Any, Any]:
        """통계 분석 실행"""
        cache_key = f"analysis_{datetime.now().strftime('%Y-%m-%d')}_{hashlib.md5(str(auction_data.get('total_vehicles', 0)).encode()).hexdigest()[:8]}"
        
        # 캐시 확인
        cached_stats = self.cache.get(cache_key)
        if cached_stats:
            return cached_stats
        
        logger.info("Starting data analysis...")
        
        try:
            # 기존 analyze_auction.py 실행
            import analyze_auction
            
            # 통계 생성
            stats = analyze_auction.analyze_price_statistics(auction_data)
            competition = analyze_auction.analyze_competition(auction_data)
            organizations = analyze_auction.analyze_organizations(auction_data)
            opportunities = analyze_auction.find_opportunities(auction_data)
            
            # 통합 통계 생성
            comprehensive_stats = {
                'generated_at': datetime.now().isoformat(),
                'price_statistics': stats,
                'competition_analysis': competition,
                'organization_analysis': organizations,
                'opportunities': opportunities
            }
            
            # defaultdict를 일반 dict로 변환
            def convert_defaultdict(obj):
                if hasattr(obj, 'default_factory'):  # defaultdict
                    return {k: convert_defaultdict(v) for k, v in obj.items()}
                elif isinstance(obj, dict):
                    return {k: convert_defaultdict(v) for k, v in obj.items()}
                elif isinstance(obj, list):
                    return [convert_defaultdict(item) for item in obj]
                else:
                    return obj
            
            comprehensive_stats = convert_defaultdict(comprehensive_stats)
            
            # 메타데이터 추가
            comprehensive_stats['analysis_date'] = datetime.now().isoformat()
            comprehensive_stats['pipeline_version'] = '1.0'
            comprehensive_stats['data_source'] = {
                'scraping_date': auction_data.get('scraping_date'),
                'total_organizations': auction_data.get('total_organizations', 0),
                'total_vehicles': auction_data.get('total_vehicles', 0)
            }
            
            # 캐시 저장
            self.cache.set(cache_key, comprehensive_stats)
            
            # 파일 저장
            output_file = self.output_dir / f'auction_statistics_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(comprehensive_stats, f, ensure_ascii=False, indent=2)
            
            logger.info(f"Analysis completed. Stats saved to {output_file}")
            return comprehensive_stats
            
        except Exception as e:
            logger.error(f"Analysis failed: {e}")
            raise
    
    def update_frontend_data(self, auction_data: Dict[Any, Any]) -> None:
        """프론트엔드용 데이터 업데이트"""
        logger.info("Updating frontend data...")
        
        try:
            # public 폴더에 최신 데이터 복사
            public_dir = Path('public')
            public_dir.mkdir(exist_ok=True)
            
            # 최신 경매 결과
            with open(public_dir / 'auction_results.json', 'w', encoding='utf-8') as f:
                json.dump(auction_data, f, ensure_ascii=False, indent=2)
            
            # 최신 통계
            stats = self.run_analysis(auction_data)
            with open(public_dir / 'auction_statistics.json', 'w', encoding='utf-8') as f:
                json.dump(stats, f, ensure_ascii=False, indent=2)
            
            logger.info("Frontend data updated successfully")
            
        except Exception as e:
            logger.error(f"Failed to update frontend data: {e}")
            raise
    
    def run_full_pipeline(self, force_refresh: bool = False) -> Dict[str, Any]:
        """전체 파이프라인 실행"""
        start_time = time.time()
        
        logger.info("=" * 50)
        logger.info("Starting Auction Pipeline")
        logger.info("=" * 50)
        
        try:
            # 1. 크롤링
            if force_refresh:
                # 캐시 강제 삭제
                today_key = f"scraping_{datetime.now().strftime('%Y-%m-%d')}"
                cache_path = self.cache._get_cache_path(today_key)
                if cache_path.exists():
                    cache_path.unlink()
                    logger.info("Force refresh: deleted scraping cache")
            
            auction_data = self.run_scraper()
            
            # 2. 통계 분석
            statistics = self.run_analysis(auction_data)
            
            # 3. 프론트엔드 데이터 업데이트
            self.update_frontend_data(auction_data)
            
            # 4. 캐시 정리
            self.cache.clear_expired()
            
            execution_time = time.time() - start_time
            
            # 실행 결과 요약
            result = {
                'execution_time': round(execution_time, 2),
                'timestamp': datetime.now().isoformat(),
                'data_summary': {
                    'total_organizations': auction_data.get('total_organizations', 0),
                    'total_vehicles': auction_data.get('total_vehicles', 0),
                    'scraping_date': auction_data.get('scraping_date'),
                    'analysis_date': statistics.get('analysis_date')
                },
                'files_created': [
                    str(f) for f in self.output_dir.glob('*.json') if f.is_file()
                ],
                'cache_status': {
                    'cache_dir': str(self.cache.cache_dir),
                    'cache_files': len(list(self.cache.cache_dir.glob('*.json')))
                }
            }
            
            logger.info("=" * 50)
            logger.info("Pipeline completed successfully!")
            logger.info(f"Execution time: {execution_time:.2f} seconds")
            logger.info(f"Organizations: {result['data_summary']['total_organizations']}")
            logger.info(f"Vehicles: {result['data_summary']['total_vehicles']}")
            logger.info("=" * 50)
            
            return result
            
        except Exception as e:
            logger.error(f"Pipeline failed: {e}")
            raise

def main():
    """메인 실행 함수"""
    import argparse
    
    parser = argparse.ArgumentParser(description='오토마트 경매 데이터 파이프라인')
    parser.add_argument('--force-refresh', action='store_true', 
                       help='캐시 무시하고 새로 크롤링')
    parser.add_argument('--clear-cache', action='store_true',
                       help='모든 캐시 삭제')
    parser.add_argument('--stats-only', action='store_true',
                       help='통계 분석만 실행')
    
    args = parser.parse_args()
    
    pipeline = AuctionPipeline()
    
    try:
        if args.clear_cache:
            # 캐시 정리
            for cache_file in pipeline.cache.cache_dir.glob('*.json'):
                cache_file.unlink()
            logger.info("All cache cleared")
            return
        
        if args.stats_only:
            # 기존 데이터로 통계만 생성
            try:
                with open('public/auction_results.json', 'r', encoding='utf-8') as f:
                    data = json.load(f)
                pipeline.run_analysis(data)
                logger.info("Statistics analysis completed")
            except FileNotFoundError:
                logger.error("auction_results.json not found. Run full pipeline first.")
            return
        
        # 전체 파이프라인 실행
        result = pipeline.run_full_pipeline(force_refresh=args.force_refresh)
        
        # 결과 출력
        print("\n" + "=" * 50)
        print("EXECUTION SUMMARY")
        print("=" * 50)
        print(f"Execution Time: {result['execution_time']} seconds")
        print(f"Total Organizations: {result['data_summary']['total_organizations']}")
        print(f"Total Vehicles: {result['data_summary']['total_vehicles']}")
        print(f"Scraping Date: {result['data_summary']['scraping_date']}")
        print(f"Cache Files: {result['cache_status']['cache_files']}")
        print("=" * 50)
        
    except KeyboardInterrupt:
        logger.info("Pipeline interrupted by user")
    except Exception as e:
        logger.error(f"Pipeline failed: {e}")
        raise

if __name__ == "__main__":
    main()
