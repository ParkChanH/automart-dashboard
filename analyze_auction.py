#!/usr/bin/env python3
"""
경매 데이터 분석 및 통계 리포트 생성
입찰자를 위한 유용한 정보 제공
"""

import json
from collections import defaultdict
from datetime import datetime
import re

def load_data():
    """JSON 데이터 로드"""
    with open('auction_results.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def analyze_price_statistics(data):
    """가격 통계 분석"""
    stats = {
        'total_vehicles': 0,
        'vehicles_with_price': 0,
        'total_amount': 0,
        'avg_price': 0,
        'median_price': 0,
        'min_price': float('inf'),
        'max_price': 0,
        'price_ranges': defaultdict(int),
        'by_vehicle_type': defaultdict(lambda: {'count': 0, 'total': 0, 'avg': 0})
    }
    
    all_prices = []
    
    for org in data['organizations']:
        for vehicle in org.get('vehicles', []):
            stats['total_vehicles'] += 1
            
            price = vehicle.get('winning_bid')
            if price and price > 0:
                stats['vehicles_with_price'] += 1
                stats['total_amount'] += price
                all_prices.append(price)
                stats['min_price'] = min(stats['min_price'], price)
                stats['max_price'] = max(stats['max_price'], price)
                
                # 가격대별 분류
                if price < 1000000:
                    stats['price_ranges']['100만원 미만'] += 1
                elif price < 3000000:
                    stats['price_ranges']['100만원~300만원'] += 1
                elif price < 5000000:
                    stats['price_ranges']['300만원~500만원'] += 1
                elif price < 10000000:
                    stats['price_ranges']['500만원~1000만원'] += 1
                elif price < 20000000:
                    stats['price_ranges']['1000만원~2000만원'] += 1
                else:
                    stats['price_ranges']['2000만원 이상'] += 1
                
                # 차량 종류별 (간단 분류)
                vehicle_name = vehicle.get('vehicle_name', '')
                vehicle_type = classify_vehicle_type(vehicle_name)
                stats['by_vehicle_type'][vehicle_type]['count'] += 1
                stats['by_vehicle_type'][vehicle_type]['total'] += price
    
    # 평균 및 중앙값 계산
    if stats['vehicles_with_price'] > 0:
        stats['avg_price'] = stats['total_amount'] / stats['vehicles_with_price']
        all_prices.sort()
        mid = len(all_prices) // 2
        stats['median_price'] = all_prices[mid]
    
    # 차량 종류별 평균 계산
    for vtype in stats['by_vehicle_type']:
        count = stats['by_vehicle_type'][vtype]['count']
        total = stats['by_vehicle_type'][vtype]['total']
        stats['by_vehicle_type'][vtype]['avg'] = total / count if count > 0 else 0
    
    return stats

def classify_vehicle_type(vehicle_name):
    """차량명으로 차종 분류"""
    if not vehicle_name:
        return '기타'
    
    name_lower = vehicle_name.lower()
    
    # 수입차 브랜드
    luxury_brands = ['벤츠', 'bmw', 'audi', '아우디', 'lexus', '렉서스', 'porsche', '포르쉐', 
                     'jaguar', '재규어', 'volvo', '볼보', 'tesla', '테슬라']
    if any(brand in name_lower for brand in luxury_brands):
        return '수입차(고급)'
    
    import_brands = ['volkswagen', '폭스바겐', 'toyota', '토요타', 'honda', '혼다', 
                     'nissan', '닛산', 'mazda', '마쯔다', 'jeep', '지프']
    if any(brand in name_lower for brand in import_brands):
        return '수입차(일반)'
    
    # 국산차 - 대형/중형
    large_sedans = ['그랜저', 'k7', 'k9', '제네시스', 'g80', 'g90']
    if any(car in name_lower for car in large_sedans):
        return '국산 대형/중형'
    
    # 국산차 - SUV/RV
    suvs = ['싼타페', '쏘렌토', '팰리세이드', '모하비', 'suv', 'rv', '카니발', '스타렉스']
    if any(car in name_lower for car in suvs):
        return '국산 SUV/RV'
    
    # 국산차 - 소형/경차
    small_cars = ['모닝', '레이', '스파크', '마티즈', '경차']
    if any(car in name_lower for car in small_cars):
        return '국산 경/소형'
    
    # 화물/상용
    trucks = ['포터', '봉고', '트럭', '화물', '다마스', '라보']
    if any(truck in name_lower for truck in trucks):
        return '화물/상용'
    
    return '국산 일반'

def analyze_competition(data):
    """경쟁률 분석"""
    stats = {
        'total_with_bids': 0,
        'total_bid_count': 0,
        'avg_competition': 0,
        'high_competition': [],  # 경쟁률 높은 차량
        'low_competition': [],   # 경쟁률 낮은 차량
        'by_price_range': defaultdict(lambda: {'count': 0, 'total_bids': 0, 'avg': 0})
    }
    
    vehicles_with_bids = []
    
    for org in data['organizations']:
        for vehicle in org.get('vehicles', []):
            bid_count = vehicle.get('bid_count')
            price = vehicle.get('winning_bid')
            
            if bid_count and bid_count > 0:
                stats['total_with_bids'] += 1
                stats['total_bid_count'] += bid_count
                
                vehicle_info = {
                    'name': vehicle.get('vehicle_name', 'N/A'),
                    'license': vehicle.get('license_plate', 'N/A'),
                    'price': price or 0,
                    'bids': bid_count,
                    'org': org.get('organization_name', 'N/A'),
                    'mileage': vehicle.get('mileage'),
                    'model_year': vehicle.get('model_year')
                }
                vehicles_with_bids.append(vehicle_info)
                
                # 가격대별 경쟁률
                if price:
                    if price < 5000000:
                        range_key = '500만원 미만'
                    elif price < 10000000:
                        range_key = '500만원~1000만원'
                    elif price < 20000000:
                        range_key = '1000만원~2000만원'
                    else:
                        range_key = '2000만원 이상'
                    
                    stats['by_price_range'][range_key]['count'] += 1
                    stats['by_price_range'][range_key]['total_bids'] += bid_count
    
    # 평균 경쟁률
    if stats['total_with_bids'] > 0:
        stats['avg_competition'] = stats['total_bid_count'] / stats['total_with_bids']
    
    # 가격대별 평균 경쟁률
    for range_key in stats['by_price_range']:
        count = stats['by_price_range'][range_key]['count']
        total = stats['by_price_range'][range_key]['total_bids']
        stats['by_price_range'][range_key]['avg'] = total / count if count > 0 else 0
    
    # 경쟁률 높은/낮은 차량 (가격 있는 것만)
    vehicles_with_price = [v for v in vehicles_with_bids if v['price'] > 0]
    vehicles_with_price.sort(key=lambda x: x['bids'], reverse=True)
    stats['high_competition'] = vehicles_with_price[:10]
    stats['low_competition'] = [v for v in vehicles_with_price if v['bids'] <= 5][:10]
    
    return stats

def analyze_organizations(data):
    """기관별 분석"""
    stats = {
        'by_type': defaultdict(lambda: {'count': 0, 'vehicles': 0, 'avg_price': 0, 'total_price': 0}),
        'top_volume': [],  # 차량 많은 기관
        'avg_price_by_org': []  # 평균 낙찰가 높은 기관
    }
    
    org_summary = []
    
    for org in data['organizations']:
        vehicles = org.get('vehicles', [])
        if not vehicles:
            continue
        
        org_type = org.get('organization_type', '기타')
        vehicle_count = len(vehicles)
        
        prices = [v.get('winning_bid', 0) for v in vehicles if v.get('winning_bid')]
        total_price = sum(prices)
        avg_price = total_price / len(prices) if prices else 0
        
        stats['by_type'][org_type]['count'] += 1
        stats['by_type'][org_type]['vehicles'] += vehicle_count
        stats['by_type'][org_type]['total_price'] += total_price
        
        org_summary.append({
            'name': org.get('organization_name', 'N/A'),
            'sub': org.get('sub_organization', ''),
            'type': org_type,
            'vehicles': vehicle_count,
            'avg_price': avg_price,
            'total_price': total_price
        })
    
    # 기관 유형별 평균 가격
    for org_type in stats['by_type']:
        total = stats['by_type'][org_type]['total_price']
        vehicles = stats['by_type'][org_type]['vehicles']
        stats['by_type'][org_type]['avg_price'] = total / vehicles if vehicles > 0 else 0
    
    # TOP 기관
    org_summary.sort(key=lambda x: x['vehicles'], reverse=True)
    stats['top_volume'] = org_summary[:10]
    
    org_with_price = [o for o in org_summary if o['avg_price'] > 0]
    org_with_price.sort(key=lambda x: x['avg_price'], reverse=True)
    stats['avg_price_by_org'] = org_with_price[:10]
    
    return stats

def find_opportunities(data):
    """입찰 기회 분석 - 저평가 차량 찾기"""
    opportunities = []
    
    for org in data['organizations']:
        for vehicle in org.get('vehicles', []):
            price = vehicle.get('winning_bid')
            estimated = vehicle.get('estimated_price')
            bid_count = vehicle.get('bid_count', 0)
            
            # 예정가 대비 낙찰가 비율 계산
            if price and estimated and estimated > 0:
                ratio = (price / estimated) * 100
                
                # 저평가 기준: 예정가 대비 80% 이하 & 경쟁률 낮음
                if ratio < 80 and bid_count < 10:
                    opportunities.append({
                        'name': vehicle.get('vehicle_name', 'N/A'),
                        'license': vehicle.get('license_plate', 'N/A'),
                        'price': price,
                        'estimated': estimated,
                        'ratio': ratio,
                        'bids': bid_count,
                        'org': org.get('organization_name', 'N/A'),
                        'location': vehicle.get('storage_location', 'N/A'),
                        'mileage': vehicle.get('mileage'),
                        'model_year': vehicle.get('model_year')
                    })
    
    opportunities.sort(key=lambda x: x['ratio'])
    return opportunities[:20]  # TOP 20

def generate_report(data):
    """전체 리포트 생성"""
    print("=" * 80)
    print("오토마트 경매 데이터 분석 리포트")
    print(f"수집 일시: {data['scraping_date']}")
    print(f"총 기관: {data['total_organizations']}개 | 총 차량: {data['total_vehicles']}대")
    print("=" * 80)
    
    # 1. 가격 통계
    print("\n📊 1. 낙찰가 통계")
    print("-" * 80)
    price_stats = analyze_price_statistics(data)
    print(f"낙찰가 있는 차량: {price_stats['vehicles_with_price']:,}대")
    print(f"총 낙찰 금액: {price_stats['total_amount']:,}원")
    print(f"평균 낙찰가: {price_stats['avg_price']:,.0f}원")
    print(f"중앙값: {price_stats['median_price']:,.0f}원")
    print(f"최저가: {price_stats['min_price']:,}원")
    print(f"최고가: {price_stats['max_price']:,}원")
    
    print("\n💰 가격대별 분포:")
    for range_name, count in sorted(price_stats['price_ranges'].items(), 
                                    key=lambda x: ['100만원 미만', '100만원~300만원', '300만원~500만원', 
                                                  '500만원~1000만원', '1000만원~2000만원', '2000만원 이상'].index(x[0])):
        percentage = (count / price_stats['vehicles_with_price'] * 100) if price_stats['vehicles_with_price'] > 0 else 0
        print(f"  {range_name}: {count:,}대 ({percentage:.1f}%)")
    
    print("\n🚗 차종별 평균 낙찰가:")
    vehicle_types = sorted(price_stats['by_vehicle_type'].items(), 
                          key=lambda x: x[1]['avg'], reverse=True)
    for vtype, stats in vehicle_types:
        if stats['count'] > 0:
            print(f"  {vtype}: {stats['avg']:,.0f}원 ({stats['count']}대)")
    
    # 2. 경쟁률 분석
    print("\n🎯 2. 경쟁률 분석")
    print("-" * 80)
    comp_stats = analyze_competition(data)
    print(f"입찰 있는 차량: {comp_stats['total_with_bids']:,}대")
    print(f"평균 입찰 건수: {comp_stats['avg_competition']:.1f}건")
    
    print("\n📈 가격대별 평균 경쟁률:")
    for range_name in ['500만원 미만', '500만원~1000만원', '1000만원~2000만원', '2000만원 이상']:
        if range_name in comp_stats['by_price_range']:
            avg = comp_stats['by_price_range'][range_name]['avg']
            count = comp_stats['by_price_range'][range_name]['count']
            print(f"  {range_name}: {avg:.1f}건 ({count}대)")
    
    print("\n🔥 경쟁률 높은 차량 TOP 10:")
    for i, v in enumerate(comp_stats['high_competition'][:10], 1):
        print(f"  {i}. {v['name']} ({v['license']}) - {v['bids']}건 입찰, {v['price']:,}원")
    
    print("\n💎 경쟁률 낮은 차량 (5건 이하):")
    for i, v in enumerate(comp_stats['low_competition'][:10], 1):
        print(f"  {i}. {v['name']} ({v['license']}) - {v['bids']}건 입찰, {v['price']:,}원")
    
    # 3. 기관별 분석
    print("\n🏢 3. 기관별 분석")
    print("-" * 80)
    org_stats = analyze_organizations(data)
    
    print("차량 많은 기관 TOP 10:")
    for i, org in enumerate(org_stats['top_volume'][:10], 1):
        print(f"  {i}. {org['name']} ({org['sub']}): {org['vehicles']}대")
    
    print("\n평균 낙찰가 높은 기관 TOP 10:")
    for i, org in enumerate(org_stats['avg_price_by_org'][:10], 1):
        print(f"  {i}. {org['name']} ({org['sub']}): {org['avg_price']:,.0f}원 ({org['vehicles']}대)")
    
    # 4. 입찰 기회
    print("\n💡 4. 입찰 기회 - 저평가 차량 (예정가 대비 80% 이하 & 경쟁률 낮음)")
    print("-" * 80)
    opportunities = find_opportunities(data)
    
    if opportunities:
        for i, opp in enumerate(opportunities[:15], 1):
            print(f"{i}. {opp['name']} ({opp['license']})")
            print(f"   낙찰가: {opp['price']:,}원 | 예정가: {opp['estimated']:,}원 | 비율: {opp['ratio']:.1f}%")
            print(f"   경쟁: {opp['bids']}건 | 기관: {opp['org']} | 보관: {opp['location']}")
    else:
        print("  현재 저평가 차량이 없습니다.")
    
    print("\n" + "=" * 80)
    print("리포트 생성 완료")
    print("=" * 80)

def save_statistics_json(data):
    """통계를 JSON으로 저장"""
    stats = {
        'generated_at': datetime.now().isoformat(),
        'price_statistics': analyze_price_statistics(data),
        'competition_analysis': analyze_competition(data),
        'organization_analysis': analyze_organizations(data),
        'opportunities': find_opportunities(data)
    }
    
    # defaultdict를 일반 dict로 변환
    def convert_defaultdict(obj):
        if isinstance(obj, defaultdict):
            return {k: convert_defaultdict(v) for k, v in obj.items()}
        elif isinstance(obj, dict):
            return {k: convert_defaultdict(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [convert_defaultdict(item) for item in obj]
        else:
            return obj
    
    stats = convert_defaultdict(stats)
    
    with open('auction_statistics.json', 'w', encoding='utf-8') as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)
    
    print("\n📁 통계 데이터가 'auction_statistics.json'에 저장되었습니다.")

if __name__ == '__main__':
    data = load_data()
    generate_report(data)
    save_statistics_json(data)
