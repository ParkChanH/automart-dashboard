#!/bin/bash

# 오토마트 경매 데이터 파이프라인 설정 스크립트

set -e

echo "🚗 오토마트 경매 데이터 파이프라인 설정"
echo "======================================="

# Python 버전 확인
python_version=$(python3 --version 2>/dev/null || python --version 2>/dev/null)
echo "Python 버전: $python_version"

# 가상환경 생성 (선택사항)
read -p "가상환경을 생성하시겠습니까? (y/n): " create_venv
if [[ $create_venv == "y" || $create_venv == "Y" ]]; then
    echo "가상환경 생성 중..."
    python3 -m venv venv || python -m venv venv
    echo "가상환경 활성화 중..."
    source venv/bin/activate
    echo "✅ 가상환경 설정 완료"
fi

# 의존성 설치
echo "의존성 설치 중..."
pip install -r requirements.txt
echo "✅ 의존성 설치 완료"

# 디렉토리 생성
echo "디렉토리 생성 중..."
mkdir -p cache output logs
echo "✅ 디렉토리 생성 완료"

# 권한 설정
echo "권한 설정 중..."
chmod +x run_pipeline.py
echo "✅ 권한 설정 완료"

# 테스트 실행
echo ""
read -p "테스트 실행을 하시겠습니까? (y/n): " run_test
if [[ $run_test == "y" || $run_test == "Y" ]]; then
    echo "테스트 실행 중..."
    python run_pipeline.py --stats-only || {
        echo "⚠️  테스트 실패: auction_results.json 파일이 없습니다."
        echo "먼저 전체 파이프라인을 실행해주세요:"
        echo "python run_pipeline.py"
    }
fi

# crontab 설정 (선택사항)
echo ""
read -p "자동 실행을 위한 crontab을 설정하시겠습니까? (y/n): " setup_cron
if [[ $setup_cron == "y" || $setup_cron == "Y" ]]; then
    current_dir=$(pwd)
    cron_job="0 9 * * * cd $current_dir && python run_pipeline.py >> logs/cron.log 2>&1"
    
    echo "crontab에 추가할 작업:"
    echo "$cron_job"
    echo ""
    read -p "이 작업을 crontab에 추가하시겠습니까? (y/n): " confirm_cron
    
    if [[ $confirm_cron == "y" || $confirm_cron == "Y" ]]; then
        (crontab -l 2>/dev/null; echo "$cron_job") | crontab -
        echo "✅ crontab 설정 완료"
        echo "매일 오전 9시에 자동 실행됩니다."
    fi
fi

echo ""
echo "======================================="
echo "🎉 설정 완료!"
echo "======================================="
echo ""
echo "사용 방법:"
echo "  python run_pipeline.py              # 전체 실행"
echo "  python run_pipeline.py --force-refresh  # 캐시 무시"
echo "  python run_pipeline.py --stats-only     # 통계만"
echo "  python run_pipeline.py --clear-cache     # 캐시 삭제"
echo ""
echo "로그 파일:"
echo "  tail -f pipeline.log"
echo "  tail -f scraper.log"
echo ""
echo "출력 파일:"
echo "  ls -la output/"
echo "  ls -la public/"
