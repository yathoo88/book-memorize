# 캘린더 기능 구현 계획

## 개요
대시보드의 "읽은 책" 카드에 "캘린더 보기" 버튼을 추가하여 사용자가 책의 읽기 시작일부터 완료일까지 캘린더 형식으로 볼 수 있는 기능을 구현합니다.

## 기능 요구사항

### 캘린더 페이지에서 보여줄 정보
- 각 날짜에 해당하는 책들의 **thumbnail 이미지**와 **별점**을 표시
- 시작일: 읽기 시작한 책 표시
- 완료일: 완독한 책 표시
- 날짜별로 책의 모든 정보(이미지, 평점) 포함

## 구현 계획

### 1단계: 대시보드 페이지 수정
**파일**: `/src/app/dashboard/page.tsx`

변경 사항:
- 126-132번 줄의 `cardAction` div에 "캘린더 보기" 버튼 추가
- 기존 "목록 보기" 버튼 옆에 배치
- `/dashboard/calendar` 경로로 링크

### 2단계: 캘린더 API 생성
**파일**: `/src/app/api/calendar/route.ts`

기능:
- 현재 로그인한 사용자의 모든 독서 기록 조회
- 날짜별로 데이터 그룹화
- 응답 형식:
  ```json
  {
    "records": [
      {
        "date": "2025-01-15",
        "type": "start",
        "book": {
          "id": "...",
          "title": "...",
          "image": "...",
          "rating": null
        }
      },
      {
        "date": "2025-01-20",
        "type": "finish",
        "book": {
          "id": "...",
          "title": "...",
          "image": "...",
          "rating": 4
        }
      }
    ]
  }
  ```

### 3단계: 캘린더 페이지 생성
**파일**: `/src/app/dashboard/calendar/page.tsx`

기능:
- 월별 캘린더 UI 구현
- 각 날짜 셀에 해당하는 책들의 thumbnail과 별점 표시
- 이전/다음 달 네비게이션
- 현재 월 표시

주요 기능:
- Calendar API에서 데이터 조회
- 현재 년월에 해당하는 데이터 필터링
- 반응형 레이아웃 구현

### 4단계: 캘린더 스타일 생성
**파일**: `/src/app/dashboard/calendar/page.module.css`

스타일 특징:
- 기존 대시보드 디자인과 일관된 glass morphism 적용
- 캘린더 그리드 레이아웃
- 책 이미지 미리보기 스타일
- 별점 표시 스타일
- 반응형 디자인 (모바일, 태블릿, 데스크탑)

## 데이터 모델 참고

### ReadingRecord 모델
```
- startDate: DateTime? (읽기 시작 날짜)
- finishDate: DateTime? (읽기 완료 날짜)
- rating: Int? (1~5 점수)
- status: String (reading | completed)
```

### Book 모델
```
- image: String? (책 이미지 URL)
- title: String
- author: String
```

## 구현 순서
1. API 생성 (데이터 조회 기능 구현)
2. 캘린더 페이지 생성 (UI + 로직)
3. 스타일 적용
4. 대시보드에 버튼 추가
5. 테스트 및 반응형 검증

## 추가 고려사항
- 책 이미지가 없는 경우 기본 이미지 또는 아이콘 표시
- 여러 책이 같은 날짜에 있는 경우 스크롤 또는 그리드 레이아웃
- 캘린더 로딩 상태 처리
- 에러 처리 (API 요청 실패 시)
