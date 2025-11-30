import re
from urllib.parse import urlparse, parse_qs

def clean_price(price_str):
    """
    가격 문자열을 숫자로 변환
    예: "8,890,000원" -> 8890000
    """
    if not price_str:
        return None
    # Remove '원' and commas, then convert to int
    cleaned = re.sub(r'[^\d]', '', price_str)
    return int(cleaned) if cleaned else None

def clean_number(num_str):
    """
    숫자 문자열 클렌징
    예: "1대" -> 1
    예: "75,225" -> 75225
    """
    if not num_str:
        return None
    cleaned = re.sub(r'[^\d]', '', num_str)
    return int(cleaned) if cleaned else None

def parse_organization_name(full_name):
    """
    기관명 파싱
    예: "[검찰청/경찰청][검찰청][서울중앙지방검찰청]"
    -> {'type': '검찰청/경찰청', 'name': '검찰청', 'sub': '서울중앙지방검찰청'}
    """
    if not full_name:
        return {'type': '', 'name': '', 'sub': ''}
        
    pattern = r'\[([^\]]+)\]'
    matches = re.findall(pattern, full_name)
    
    return {
        'type': matches[0] if len(matches) > 0 else '',
        'name': matches[1] if len(matches) > 1 else '',
        'sub': matches[2] if len(matches) > 2 else ''
    }

def parse_datetime(datetime_str):
    """
    날짜/시간 파싱
    예: "2025-11-28 (14:00)" -> {'date': '2025-11-28', 'time': '14:00'}
    """
    if not datetime_str:
        return {'date': None, 'time': None}
        
    match = re.match(r'(\d{4}-\d{2}-\d{2})\s*\((\d{2}:\d{2})\)', datetime_str)
    if match:
        return {
            'date': match.group(1),
            'time': match.group(2)
        }
    # Fallback for date only
    match_date = re.match(r'(\d{4}-\d{2}-\d{2})', datetime_str)
    if match_date:
        return {'date': match_date.group(1), 'time': None}
        
    return {'date': datetime_str, 'time': None}

def parse_organization_url(url):
    """
    기관 URL에서 타입과 파라미터 추출
    """
    if not url:
        return {'bid_type': '', 'category': 'unknown', 'path': '', 'params': {}}

    parsed = urlparse(url)
    params = parse_qs(parsed.query)
    
    bid_type = params.get('bidType', [''])[0]
    
    # bidType에 따른 기관 분류
    type_map = {
        '1': '금융기관',
        '2': '공공기관',
        '3': '관공서(세무)',
        '4': '관공서(세외)',
        '5': '장기미반환/방치',
        '6': '검찰청/경찰청'
    }
    
    return {
        'bid_type': bid_type,
        'category': type_map.get(bid_type, 'unknown'),
        'path': parsed.path,
        'params': params
    }
