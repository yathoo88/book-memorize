# 네이버 도서 검색 API 발급 및 설정 가이드

이 문서는 네이버 도서 검색 API의 Client ID와 Secret을 발급받고 설정하는 방법을 설명합니다.

## 목차
1. [네이버 개발자 센터 가입](#네이버-개발자-센터-가입)
2. [애플리케이션 등록](#애플리케이션-등록)
3. [API 키 발급](#api-키-발급)
4. [환경변수 설정](#환경변수-설정)
5. [API 테스트](#api-테스트)
6. [참고사항](#참고사항)

---

## 네이버 개발자 센터 가입

### Step 1: 네이버 개발자 센터 접속

1. [네이버 개발자 센터](https://developers.naver.com/)에 접속합니다.
   - URL: https://developers.naver.com/

2. 우측 상단의 **`로그인`** 버튼 클릭

3. 네이버 계정으로 로그인 (없으면 회원가입)

### Step 2: 개발자 등록

1. 로그인 후 상단 메뉴에서 **`마이페이지`** 클릭
2. **`개발자 정보`** 탭에서 개발자 등록 정보 작성
3. 이름, 이메일, 전화번호 등 필수 정보 입력
4. **`등록`** 버튼 클릭

### Step 3: 개발자 가입 확인

- 개발자 등록이 완료되면 애플리케이션 등록이 가능합니다.

---

## 애플리케이션 등록

### Step 1: 애플리케이션 등록 페이지 이동

1. 네이버 개발자 센터 왼쪽 메뉴에서 **`애플리케이션`** → **`애플리케이션 등록`** 클릭
2. 또는 URL 직접 입력: https://developers.naver.com/apps

### Step 2: 새 애플리케이션 추가

1. **`애플리케이션 등록`** 버튼 클릭
2. 다음 정보 입력:

   | 항목 | 설명 | 예시 |
   |------|------|------|
   | **애플리케이션 이름** | 앱의 이름 | `독서 기록 서비스` |
   | **사용할 API** | 검색 > 책 선택 | 책 (Book Search) |
   | **사용 환경** | 웹 애플리케이션 선택 | 웹 애플리케이션 |
   | **서비스 주소** | 로컬 개발 환경 | `http://localhost:3000` |
   | **로고** | 아이콘 업로드 (선택사항) | - |
   | **설명** | 간단한 설명 | `네이버 API를 이용한 독서 기록 서비스` |

3. **`등록`** 버튼 클릭

### Step 3: 애플리케이션 확인

- 등록이 완료되면 애플리케이션 목록에 표시됩니다.
- 상태: `개발 중` (배포 전이므로 정상)

---

## API 키 발급

### Step 1: 애플리케이션 상세 페이지 접속

1. 등록한 애플리케이션 클릭
2. **`애플리케이션 상세`** 페이지 확인

### Step 2: Client ID와 Secret 확인

다음 정보를 확인할 수 있습니다:

```
┌─────────────────────────────────────────┐
│ 애플리케이션 정보                         │
├─────────────────────────────────────────┤
│ Client ID                               │
│ abc1234567890defghijklmnop             │
│                                         │
│ Client Secret                           │
│ XyZaBcDeFgHiJkLmNoPqRsTuVwXyZa        │
└─────────────────────────────────────────┘
```

### Step 3: 키 복사

1. **Client ID** 우측의 복사 버튼 클릭
2. **Client Secret** 우측의 복사 버튼 클릭

> ⚠️ **보안 주의**: Client Secret은 절대 공개하지 마세요. GitHub이나 공개 저장소에 업로드하면 안 됩니다.

---

## 환경변수 설정

### Step 1: .env.local 파일 생성

프로젝트 루트 디렉토리에서:

```bash
# .env.example을 복사하여 .env.local 생성
cp .env.example .env.local
```

### Step 2: 네이버 API 키 입력

`.env.local` 파일을 열어 다음 부분을 수정합니다:

```env
# Before (변경 전)
NAVER_CLIENT_ID="your_naver_client_id"
NAVER_CLIENT_SECRET="your_naver_client_secret"

# After (변경 후)
NAVER_CLIENT_ID="abc1234567890defghijklmnop"
NAVER_CLIENT_SECRET="XyZaBcDeFgHiJkLmNoPqRsTuVwXyZa"
```

### Step 3: NextAuth Secret 생성

OpenSSL을 사용하여 보안 시크릿 생성:

```bash
openssl rand -base64 32
```

출력 예시:
```
aBc1234567890dEfGhIjKlMnOpQrStUvWxYzAbCdEfGhIj==
```

이 값을 `.env.local`의 `NEXTAUTH_SECRET`에 붙여넣기:

```env
NEXTAUTH_SECRET="aBc1234567890dEfGhIjKlMnOpQrStUvWxYzAbCdEfGhIj=="
```

### Step 4: 파일 저장

`.env.local` 파일 저장 후, 개발 서버 재시작이 필요합니다:

```bash
npm run dev
```

---

## API 테스트

### Step 1: 로컬 서버 실행

```bash
# Docker로 PostgreSQL 시작
docker-compose up -d

# 개발 서버 시작
npm run dev
```

### Step 2: 도서 검색 API 테스트

브라우저 또는 curl로 다음 요청 테스트:

```bash
# 예: "JavaScript" 검색
curl "http://localhost:3000/api/search?query=JavaScript"
```

기대 응답 (성공 시):
```json
{
  "lastBuildDate": "2024-11-17T10:00:00+0900",
  "total": 100,
  "start": 1,
  "display": 20,
  "items": [
    {
      "title": "JavaScript <b>완벽</b> 가이드",
      "link": "https://...",
      "image": "https://...",
      "author": "David Flanagan",
      "price": "50000",
      "discount": "45000",
      "publisher": "한빛미디어",
      "pubdate": "20200101",
      "isbn": "1234567890"
    },
    ...
  ]
}
```

### Step 3: 오류 해결

**`403 Forbidden` 오류**
- Client ID 또는 Secret이 잘못되었을 가능성
- .env.local에서 정확하게 입력했는지 확인
- 개발 서버 재시작

**`400 Bad Request` 오류**
- query 파라미터 누락 또는 잘못됨
- 올바른 형식: `/api/search?query=검색어`

**네이워크 오류 (ECONNREFUSED)**
- 네이버 API 서버 접속 불가
- 인터넷 연결 확인
- 네이버 API 상태 확인

---

## 참고사항

### 1. API 호출 제한
- **하루 호출량**: 25,000회 (개발 애플리케이션)
- **초당 호출량**: 10회

### 2. 배포 후 설정
프로덕션 배포 시:
1. 서비스 주소를 실제 도메인으로 변경
2. 네이버 개발자 센터에서 애플리케이션 상태를 **`운영 중`**으로 변경
3. 호출 제한이 증가할 수 있음 (심사 필요)

### 3. API 문서
- [네이버 도서 검색 API 공식 문서](https://developers.naver.com/docs/search/book/)
- 요청/응답 형식, 파라미터 상세 설명

### 4. 보안 관련
- `.env.local`은 `.gitignore`에 추가되어야 함 (GitHub 업로드 금지)
- Client Secret 절대 노출 금지
- 프론트엔드에서 직접 API 호출 금지 (Next.js API Route 프록시 사용)

---

## 완료 체크리스트

- [ ] 네이버 개발자 센터 가입
- [ ] 개발자 등록
- [ ] 애플리케이션 등록
- [ ] Client ID 및 Secret 확인
- [ ] `.env.local` 파일 생성
- [ ] NAVER_CLIENT_ID, NAVER_CLIENT_SECRET 입력
- [ ] NEXTAUTH_SECRET 생성 및 입력
- [ ] 개발 서버 실행
- [ ] API 테스트 (도서 검색 성공 확인)

모든 항목을 완료하면 프로젝트 개발을 시작할 수 있습니다!

---

## 추가 지원

문제 발생 시:
1. [네이버 개발자 포럼](https://developers.naver.com/forum)
2. [공식 문서](https://developers.naver.com/docs)
3. 이슈 트래커에서 상세 로그 확인
