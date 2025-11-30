import requests
import re
from bs4 import BeautifulSoup
import time
import logging
from urllib.parse import urljoin
from utils import (
    clean_price, clean_number, parse_organization_name, 
    parse_datetime, parse_organization_url
)

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('scraper.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class AuctionScraper:
    def __init__(self, base_url="https://www.automart.co.kr"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })

    def _get_soup(self, url):
        """URL에서 HTML을 가져와 BeautifulSoup 객체로 반환"""
        try:
            response = self.session.get(url, timeout=10)
            response.raise_for_status()
            # 인코딩 자동 감지 또는 EUC-KR/CP949 시도 (국내 사이트 특성)
            response.encoding = response.apparent_encoding
            return BeautifulSoup(response.text, 'html.parser')
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to fetch {url}: {e}")
            return None
    
    def _extract_query_param(self, url, param_name):
        """URL에서 특정 쿼리 파라미터 추출"""
        if not url:
            return None
        from urllib.parse import urlparse, parse_qs
        parsed = urlparse(url)
        params = parse_qs(parsed.query)
        return params.get(param_name, [None])[0]
    
    def _build_halbu_page_url(self, base_url, page_no):
        """Halbu 페이지 URL에 PageNo 파라미터 추가"""
        from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
        u = urlparse(base_url)
        qs = parse_qs(u.query)
        qs["PageNo"] = [str(page_no)]
        qs.setdefault("ItemPerPageNo", ["10"])
        qs.setdefault("PagePerBlockCnt", ["10"])
        new_query = urlencode(qs, doseq=True)
        return urlunparse((u.scheme, u.netloc, u.path, u.params, new_query, u.fragment))

    def scrape_organizations(self):
        """Step 1: 메인 페이지에서 기관 목록 수집 (AJAX)"""
        # AJAX URL
        ajax_url = urljoin(self.base_url, "/inc/pub_auction/pub_auction_announceList_ajax.asp")
        logger.info(f"Scraping organizations from {ajax_url}")
        
        # Headers for AJAX
        headers = {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest'
        }
        self.session.headers.update(headers)
        
        # Data for POST
        data = {
            'type': 'Y',
            'num': '4', # 발표완료/금일발표 등 탭 번호. 4는 발표완료(최근)로 추정
            'detail_1': '1', 'detail_2': '1', 'detail_3': '1', 
            'detail_4': '1', 'detail_5': '1', 'detail_6': '1', 
            'son2': '1'
        }
        
        try:
            response = self.session.post(ajax_url, data=data, timeout=10)
            response.raise_for_status()
            response.encoding = response.apparent_encoding
            soup = BeautifulSoup(response.text, 'html.parser')
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to fetch organizations: {e}")
            return []

        organizations = []
        # 테이블 클래스 tb1_1 선택
        rows = soup.select('table.tb1_1 tr')
        
        for row in rows:
            # th가 포함된 행은 건너뜀
            if row.find('th'):
                continue
                
            cells = row.find_all('td')
            if len(cells) < 3:
                continue
            
            try:
                # 1. 기관 정보
                org_link = cells[0].find('a')
                if not org_link:
                    continue
                    
                full_name = org_link.text.strip()
                org_url_path = org_link.get('href')
                full_org_url = urljoin(self.base_url, org_url_path)
                
                org_info = parse_organization_name(full_name)
                url_info = parse_organization_url(full_org_url)
                
                # 2. 발표일시
                datetime_str = cells[1].text.strip()
                datetime_info = parse_datetime(datetime_str)
                
                # 3. 차량수
                vehicle_count_str = cells[2].text.strip()
                vehicle_count = clean_number(vehicle_count_str)
                
                org_data = {
                    "organization_type": org_info['type'],
                    "organization_name": org_info['name'],
                    "sub_organization": org_info['sub'],
                    "announcement_date": datetime_info['date'],
                    "announcement_time": datetime_info['time'],
                    "total_vehicles": vehicle_count,
                    "result_url": org_url_path,
                    "full_result_url": full_org_url,
                    "bid_type": url_info['bid_type'],
                    "url_params": url_info['params']
                }
                organizations.append(org_data)
                
            except Exception as e:
                logger.error(f"Error parsing organization row: {e}")
                continue
                
        logger.info(f"Found {len(organizations)} organizations")
        
        # Reset headers to avoid issues with subsequent GET requests
        del self.session.headers['Content-Type']
        del self.session.headers['X-Requested-With']
        
        return organizations
    
    def scrape_halbu_results(self, org_url):
        """금융기관/회원사 낙찰 결과 수집 (board_list_search_content 구조)"""
        full_url = urljoin(self.base_url, org_url) if not org_url.startswith('http') else org_url
        logger.info(f"Scraping Halbu results from {full_url}")
        
        all_vehicles = []
        page_no = 1
        
        while True:
            # 페이지 URL 생성
            if page_no == 1:
                page_url = full_url
            else:
                page_url = self._build_halbu_page_url(full_url, page_no)
            
            soup = self._get_soup(page_url)
            if not soup:
                break
            
            # board_list_search_content 테이블들 찾기
            content_tables = soup.select('table.board_list_search_content')
            
            if not content_tables:
                # 더 이상 데이터 없음
                break
            
            for box in content_tables:
                try:
                    tds = box.select('td.serach_mina_text')
                    if len(tds) < 6:
                        continue
                    
                    # 1) 공고/NotNo
                    notice_a = tds[0].find('a')
                    notice_text = notice_a.get_text(separator=' ', strip=True) if notice_a else ""
                    notice_href = notice_a.get('href') if notice_a else None
                    notno = self._extract_query_param(notice_href, 'NotNo') if notice_href else None
                    
                    # 2) 차량번호/차량명/상세 URL
                    car_a = tds[1].find('a')
                    detail_url = car_a.get('href') if car_a else None
                    car_text = car_a.get_text(separator=' ', strip=True) if car_a else tds[1].get_text(separator=' ', strip=True)
                    # 예: "XXX2315 카니발 R 디"
                    parts = car_text.split(maxsplit=1)
                    license_plate = parts[0] if parts else None
                    vehicle_name = parts[1] if len(parts) > 1 else None
                    
                    # 3) 보관소
                    storage_location = tds[2].get_text(separator=' ', strip=True)
                    
                    # 4) 발표일/시간
                    dt_text = tds[3].get_text(separator=' ', strip=True)
                    # "2025.11.28 (14:00)" 형태
                    date_match = re.search(r'(\d{4}\.\d{2}\.\d{2})', dt_text)
                    time_match = re.search(r'\((\d{2}:\d{2})\)', dt_text)
                    announcement_date = date_match.group(1).replace('.', '-') if date_match else None
                    announcement_time = time_match.group(1) if time_match else None
                    
                    # 5) 낙찰자
                    winner_info = tds[4].get_text(separator=' ', strip=True)
                    
                    # 6) 낙찰금액
                    winning_bid = clean_price(tds[5].get_text(strip=True))
                    
                    # 7) 진행상태/결과 링크
                    last_a = box.select_one('td.serach_mina_text.last-title a')
                    result_href = last_a.get('href') if last_a else None
                    
                    vehicle_data = {
                        "license_plate": license_plate,
                        "vehicle_name": vehicle_name,
                        "storage_location": storage_location,
                        "announcement_date": announcement_date,
                        "announcement_time": announcement_time,
                        "winner_info": winner_info,
                        "winning_bid": winning_bid,
                        "notice_no": notno,
                        "notice_text": notice_text,
                        "detail_url": detail_url,
                        "full_detail_url": urljoin(self.base_url, detail_url) if detail_url else None,
                        "result_url": result_href,
                        "full_result_url": urljoin(self.base_url, result_href) if result_href else None,
                    }
                    all_vehicles.append(vehicle_data)
                    
                except Exception as e:
                    logger.error(f"Error parsing Halbu vehicle row: {e}")
                    continue
            
            logger.info(f"Found {len(content_tables)} vehicles on page {page_no}")
            
            # 페이지네이션 체크 (간단히 다음 페이지 시도)
            # 실제로는 gfnpagemove 링크 확인하는 게 더 정확
            if len(content_tables) < 10:  # 페이지당 10개씩이므로
                break
            
            page_no += 1
            time.sleep(0.5)
        
        logger.info(f"Total found {len(all_vehicles)} Halbu vehicles across {page_no} page(s)")
        return all_vehicles

    def scrape_auction_results(self, org_url, bid_type=None):
        """Step 2: 각 기관의 낙찰 결과 수집 (페이지네이션 포함)
        
        Args:
            org_url: 기관 결과 페이지 URL
            bid_type: 기관 유형 (1=금융, 2=공공, 3=세무, 4=세외, 5=미반환/방치, 6=검찰/경찰)
        """
        full_url = urljoin(self.base_url, org_url) if not org_url.startswith('http') else org_url
        
        # 금융기관/회원사는 별도 메서드로 처리
        if "Pub_CarHalbu" in full_url or bid_type == '1':
            return self.scrape_halbu_results(full_url)
        
        logger.info(f"Scraping auction results from {full_url}")
        
        all_vehicles = []
        current_page = 1
        
        while True:
            # 페이지 URL 생성 (첫 페이지는 원본 URL 사용)
            if current_page == 1:
                page_url = full_url
            else:
                # 페이지네이션 파라미터 추가 (사이트마다 다를 수 있음)
                separator = '&' if '?' in full_url else '?'
                page_url = f"{full_url}{separator}page={current_page}"
            
            soup = self._get_soup(page_url)
            if not soup:
                break
                
            vehicles = []
            # 테이블 클래스 tb_list 선택
            rows = soup.select('table.tb_list tr')
            
            if not rows:
                # 테이블이 없으면 페이지네이션 종료
                break
            
            for row in rows:
                # 헤더 행 건너뜀
                cells = row.find_all('td')
                if not cells:
                    continue
                
                # 데이터 행은 정확히 7개의 셀을 가짐
                if len(cells) != 7:
                    continue
                    
                # 7개 셀이고 첫 번째가 '순번'이면 헤더 행
                if cells[0].text.strip() == '순번':
                    continue
                    
                try:
                    # 데이터 파싱
                    # 순번(0), 차량번호(1), 차량명(2), 모델연도(3), 낙찰금액(4), 입찰건수(5), 낙찰자(6)
                    sequence = clean_number(cells[0].text.strip())
                    
                    car_no_link = cells[1].find('a')
                    license_plate = car_no_link.text.strip() if car_no_link else cells[1].text.strip()
                    detail_url = car_no_link.get('href') if car_no_link else None
                    
                    vehicle_name = cells[2].text.strip()
                    model_year = cells[3].text.strip()
                    
                    winning_bid = clean_price(cells[4].text.strip())
                    bid_count = clean_number(cells[5].text.strip())
                    winner_info = cells[6].text.strip()
                    
                    vehicle_data = {
                        "sequence": sequence,
                        "license_plate": license_plate,
                        "vehicle_name": vehicle_name,
                        "model_year_summary": model_year,
                        "winning_bid": winning_bid,
                        "bid_count": bid_count,
                        "winner_info": winner_info,
                        "detail_url": detail_url,
                        "full_detail_url": urljoin(self.base_url, detail_url) if detail_url else None
                    }
                    vehicles.append(vehicle_data)
                    
                except Exception as e:
                    logger.error(f"Error parsing vehicle row: {e}")
                    continue
            
            # 이 페이지에서 차량을 찾았으면 추가
            if vehicles:
                all_vehicles.extend(vehicles)
                logger.info(f"Found {len(vehicles)} vehicles on page {current_page}")
            else:
                # 차량이 없으면 페이지네이션 종료
                break
            
            # 다음 페이지 링크 확인
            # 일반적인 페이지네이션 패턴: <a>다음</a>, <a>next</a>, <a>></a> 등
            next_link = soup.find('a', text=re.compile(r'다음|next|>|▶', re.IGNORECASE))
            if not next_link or 'disabled' in next_link.get('class', []):
                # 다음 페이지 링크가 없거나 비활성화되어 있으면 종료
                break
            
            current_page += 1
            time.sleep(0.5)  # 페이지 간 지연
                
        logger.info(f"Total found {len(all_vehicles)} vehicles across {current_page} page(s)")
        return all_vehicles

    def scrape_vehicle_details(self, vehicle_url):
        """Step 3: 각 차량의 상세 정보 수집"""
        if not vehicle_url:
            return {}
            
        full_url = urljoin(self.base_url, vehicle_url) if not vehicle_url.startswith('http') else vehicle_url
        # logger.info(f"Scraping vehicle details from {full_url}") # 너무 많으면 로그 줄임
        
        soup = self._get_soup(full_url)
        if not soup:
            return {}
            
        details = {}
        
        try:
            # car_info 테이블 파싱
            info_table = soup.select_one('table.car_info')
            if info_table:
                # key-value 쌍 추출 (tit_blue -> tb_cont)
                # 구조가 tit, val, tit, val... 형태임
                cells = info_table.find_all('td')
                current_key = None
                
                for cell in cells:
                    if 'tit_blue' in cell.get('class', []):
                        current_key = cell.text.strip()
                    elif 'tb_cont' in cell.get('class', []) and current_key:
                        value = cell.text.strip()
                        
                        # 키에 따른 데이터 매핑
                        if '모델연도' in current_key:
                            # "2019 / 자동" 형태 분리
                            parts = value.split('/')
                            if len(parts) >= 2:
                                details['model_year'] = clean_number(parts[0])
                                details['transmission'] = parts[1].strip()
                            else:
                                details['model_year'] = clean_number(value)
                        
                        elif '주행거리' in current_key:
                            details['mileage'] = clean_number(value)
                            
                        elif '배기량' in current_key: # 색상/배기량
                             # "흰색 / 2,000cc" 형태
                            parts = value.split('/')
                            if len(parts) >= 2:
                                details['color'] = parts[0].strip()
                                details['displacement'] = parts[1].strip()
                            else:
                                details['color'] = value
                                
                        elif '예 정 가' in current_key or '예정가' in current_key:
                            details['estimated_price'] = clean_price(value)
                            
                        elif '공고' in current_key:
                            details['announcement'] = value
                            
                        elif '보관소' in current_key:
                            details['storage_location'] = value
                            
                        elif '차량명' in current_key:
                            # 연료 타입 추출 (예: "쏘나타 (휘발유)")
                            match = re.search(r'\(([^)]+)\)$', value)
                            if match:
                                details['fuel_type'] = match.group(1)
                            # 상세 페이지의 차량명이 더 정확할 수 있음
                            details['vehicle_name_detail'] = value

                        elif '검사유효' in current_key: # 자동차검사유효기간
                             details['inspection_expiry'] = value
                        
                        elif '최초등록' in current_key:
                             details['first_registration'] = value
                             
                        elif '제작년도' in current_key:
                             details['manufacture_year'] = clean_number(value)
                             
                        current_key = None # Reset
            
            # 기타 텍스트 정보 (유의사항 등)
            # 구조가 복잡할 수 있으므로 필요한 경우 추가 파싱
            
            # 이미지 URL 추출
            images = []
            img_tags = soup.select('td.car_pic img') # 혹은 다른 셀렉터
            # 실제 구조 확인 필요, 가이드에는 td.car_pic a img 로 되어있음
            if not img_tags:
                 img_tags = soup.select('img[name="main_img"]') # 메인 이미지 등
            
            # 가이드 셀렉터 시도
            if not img_tags:
                img_tags = soup.select('td.car_pic a img')

            for img in img_tags:
                src = img.get('src')
                if src:
                    images.append(urljoin(self.base_url, src))
            
            details['images'] = images
            
            # 설명 텍스트 등 추가 추출 가능
            
        except Exception as e:
            logger.error(f"Error parsing vehicle details: {e}")
            
        return details
