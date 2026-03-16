# 공수계산 앱
건설현장 근로자가 일한 날짜와 금액을 기록하고 월별 합계를 확인하는 앱.

## 기술 스택
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- localStorage (데이터 저장)

## 핵심 기능 (v0.1)
1. 월간 캘린더 뷰 - 일한 날짜에 마커 표시
2. 일별 작업 기록 - 현장명, 작업내용, 일당금액 (하루 여러 건 가능)
3. 월 합계 - 총 근무일수 + 총 금액
4. 모바일 우선 디자인

## 데이터 구조
WorkLog { id: string, date: string, siteName: string, description: string, amount: number }
localStorage 키: "workLogs"

## 컨벤션
- 한국어 UI
- 컴포넌트는 src/components/
- 페이지는 src/app/
