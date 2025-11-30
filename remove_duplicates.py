#!/usr/bin/env python3
"""
중복 차량 데이터 제거 유틸리티
차량명과 번호판을 기준으로 중복 데이터를 제거합니다.
"""

import json
import sys
from collections import defaultdict
from datetime import datetime

def load_data(filename):
    """JSON 데이터 로드"""
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"❌ 파일을 찾을 수 없습니다: {filename}")
        return None
    except json.JSONDecodeError as e:
        print(f"❌ JSON 파싱 오류: {e}")
        return None

def remove_duplicates(data):
    """중복 차량 제거"""
    if not data or 'organizations' not in data:
        return data, 0
    
    organizations = data['organizations']
    vehicle_map = {}
    duplicates_count = 0
    
    for org in organizations:
        vehicles = org.get('vehicles', [])
        
        for i, vehicle in enumerate(vehicles):
            # 고유 키 생성
            vehicle_name = vehicle.get('vehicle_name', '')
            license_plate = vehicle.get('license_plate', '')
            unique_key = f"{vehicle_name}_{license_plate}"
            
            if unique_key not in vehicle_map:
                vehicle_map[unique_key] = {
                    'vehicle': vehicle,
                    'org': org
                }
            else:
                # 중복 발생
                duplicates_count += 1
                existing = vehicle_map[unique_key]['vehicle']
                
                # 더 가치있는 데이터 선택 (낙찰가가 높은 것)
                current_price = vehicle.get('winning_bid', 0)
                existing_price = existing.get('winning_bid', 0)
                
                if current_price > existing_price:
                    vehicle_map[unique_key] = {
                        'vehicle': vehicle,
                        'org': org
                    }
                    print(f"🔄 업데이트: {vehicle_name} ({license_plate}) - {existing_price:,}원 → {current_price:,}원")
                else:
                    print(f"🗑️  제거: {vehicle_name} ({license_plate}) - {current_price:,}원")
    
    # 고유 차량들로 재구성
    unique_vehicles = list(vehicle_map.values())
    
    # 새로운 데이터 구조 생성
    new_data = {
        'scraping_date': data.get('scraping_date'),
        'total_organizations': len(set(item['org']['organization_name'] for item in unique_vehicles)),
        'total_vehicles': len(unique_vehicles),
        'organizations': []
    }
    
    # 기관별로 그룹화
    org_map = {}
    for item in unique_vehicles:
        org_name = item['org']['organization_name']
        if org_name not in org_map:
            org_map[org_name] = {
                'organization_type': item['org']['organization_type'],
                'organization_name': item['org']['organization_name'],
                'sub_organization': item['org']['sub_organization'],
                'announcement_date': item['org']['announcement_date'],
                'announcement_time': item['org']['announcement_time'],
                'total_vehicles': 0,
                'result_url': item['org']['result_url'],
                'full_result_url': item['org']['full_result_url'],
                'bid_type': item['org']['bid_type'],
                'url_params': item['org']['url_params'],
                'vehicles': []
            }
        org_map[org_name]['vehicles'].append(item['vehicle'])
    
    # 차량 수 업데이트
    for org in org_map.values():
        org['total_vehicles'] = len(org['vehicles'])
    
    new_data['organizations'] = list(org_map.values())
    
    return new_data, duplicates_count

def save_data(data, filename):
    """데이터 저장"""
    try:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"✅ 데이터 저장 완료: {filename}")
        return True
    except Exception as e:
        print(f"❌ 저장 오류: {e}")
        return False

def main():
    """메인 실행 함수"""
    input_file = 'auction_results.json'
    backup_file = f'auction_results_backup_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
    
    print("🚗 차량 경매 데이터 중복 제거 유틸리티")
    print("=" * 50)
    
    # 1. 데이터 로드
    print(f"📂 데이터 로드: {input_file}")
    data = load_data(input_file)
    
    if not data:
        sys.exit(1)
    
    original_count = data.get('total_vehicles', 0)
    original_orgs = data.get('total_organizations', 0)
    print(f"📊 원본 데이터: {original_count:,}개 차량, {original_orgs}개 기관")
    
    # 2. 백업 생성
    print(f"💾 백업 생성: {backup_file}")
    if not save_data(data, backup_file):
        sys.exit(1)
    
    # 3. 중복 제거
    print("🧹 중복 데이터 제거 중...")
    unique_data, duplicates_count = remove_duplicates(data)
    
    unique_count = unique_data.get('total_vehicles', 0)
    unique_orgs = unique_data.get('total_organizations', 0)
    print(f"📊 중복 제거 후: {unique_count:,}개 차량, {unique_orgs}개 기관")
    print(f"🗑️  제거된 차량: {duplicates_count:,}개 ({duplicates_count/original_count*100:.1f}%)")
    
    # 4. 결과 저장
    print(f"💾 결과 저장: {input_file}")
    if save_data(unique_data, input_file):
        print("✅ 중복 제거 완료!")
    else:
        sys.exit(1)
    
    # 5. 통계 출력
    print("\n📈 제거 통계:")
    print(f"   원본 차량: {original_count:,}개")
    print(f"   고유 차량: {unique_count:,}개")
    print(f"   제거 차량: {duplicates_count:,}개 ({duplicates_count/original_count*100:.1f}%)")
    print(f"   원본 기관: {original_orgs}개")
    print(f"   고유 기관: {unique_orgs}개")
    print(f"   백업 파일: {backup_file}")

if __name__ == "__main__":
    main()
