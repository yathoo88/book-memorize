# 한국형 독서 기록 웹 서비스 - 구축 계획서

## 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [기술 스택](#기술-스택)
3. [프로젝트 구조](#프로젝트-구조)
4. [CSS Modules 마이그레이션 계획](#css-modules-마이그레이션-계획)
5. [구현 단계별 가이드](#구현-단계별-가이드)
6. [데이터베이스 설계](#데이터베이스-설계)
7. [API 명세](#api-명세)
8. [환경 설정](#환경-설정)
9. [배포 가이드](#배포-가이드)

---

## 프로젝트 개요

### 목표
- **로컬 개발 환경**에서 Docker + PostgreSQL을 활용한 완전한 독서 기록 서비스
- 네이버 도서 검색 API와의 통합
- 흑백 기반의 Glassmorphism 디자인 적용
- 사용자 인증 및 개인화된 독서 기록 관리

### 핵심 기능
1. **사용자 인증**: 이메일/비밀번호 기반 회원가입 및 로그인
2. **도서 검색**: 네이버 도서 검색 API를 통한 실시간 검색
3. **독서 기록 관리**: 읽은 책 저장, 평점/리뷰 작성, 읽은 날짜 기록
4. **사용자 대시보드**: 읽은 책 통계, 최근 읽은 책 목록

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| **Frontend** | Next.js 14+ (App Router) |
| **Styling** | CSS Modules (Glassmorphism Design System) |
| **Backend** | Next.js API Routes |
| **Database** | PostgreSQL 16 (Docker) |
| **ORM** | Prisma |
| **Authentication** | Auth.js v5 |
| **External API** | Naver Book Search API |
| **Language** | TypeScript |

---

## 프로젝트 구조

```
windsurf-project/
├── docker-compose.yml          # Docker 설정 (PostgreSQL)
├── prisma/
│   ├── schema.prisma           # Prisma 스키마
│   └── migrations/             # DB 마이그레이션 파일
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── layout.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx        # 사용자 대시보드
│   │   │   ├── books/page.tsx  # 책 목록
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/           # Auth.js 핸들러
│   │   │   ├── search/route.ts # 도서 검색 프록시
│   │   │   ├── books/          # 책 CRUD API
│   │   │   │   ├── route.ts
│   │   │   │   ├── [id]/route.ts
│   │   │   │   └── [id]/reviews/route.ts
│   │   │   └── user/
│   │   │       └── route.ts    # 사용자 정보
│   │   └── globals.css
│   ├── styles/
│   │   ├── glassmorphism.module.css   # 글라스모피즘 공통 스타일
│   │   └── animations.module.css      # 애니메이션 정의
│   ├── lib/
│   │   ├── auth.ts             # Auth.js 설정
│   │   ├── prisma.ts           # Prisma 클라이언트
│   │   └── naver-api.ts        # 네이버 API 헬퍼
│   ├── components/
│   │   ├── GlassButton/
│   │   │   ├── GlassButton.tsx
│   │   │   └── GlassButton.module.css
│   │   ├── GlassCard/
│   │   │   ├── GlassCard.tsx
│   │   │   └── GlassCard.module.css
│   │   ├── BookCard/
│   │   │   ├── BookCard.tsx
│   │   │   └── BookCard.module.css
│   │   └── SessionProvider/
│   │       └── SessionProvider.tsx
│   └── types/
│       └── index.ts            # TypeScript 타입 정의
├── .env.example
├── .env.local                  # (커밋 안 함)
├── next.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## CSS Modules 마이그레이션 계획

### 개요
Tailwind CSS에서 CSS Modules로 마이그레이션하여 글라스모피즘 디자인을 더욱 정밀하게 표현합니다.

### 선택 이유
1. **Next.js 기본 지원**: 추가 설정 없이 CSS Modules 사용 가능
2. **정밀한 제어**: `backdrop-filter`, `blur`, `gradient` 세밀하게 조정
3. **CSS 변수 시스템**: 동적 스타일링 및 반응형 효과 구현 용이
4. **성능 최적화**: 번들 크기 감소 (Tailwind CSS 제거)
5. **글라스모피즘 최적화**: 다층 블러, 투명도, 애니메이션 표현 강화

### 디자인 시스템

#### CSS 변수 (globals.css)
```css
/* 블러 효과 */
--blur-sm: blur(4px);
--blur-md: blur(10px);
--blur-lg: blur(16px);
--blur-xl: blur(20px);

/* 투명도 */
--opacity-light: 0.05;
--opacity-medium: 0.1;
--opacity-heavy: 0.15;

/* 글라스모피즘 배경 */
--glass-bg: linear-gradient(
  135deg,
  rgba(255, 255, 255, 0.08),
  rgba(255, 255, 255, 0.03)
);

/* 그림자 */
--glass-shadow: 0 4px 20px rgba(31, 38, 135, 0.2);
--glass-shadow-lg: 0 6px 28px rgba(31, 38, 135, 0.28);

/* 테두리 */
--glass-border: rgba(255, 255, 255, 0.1);
```

#### 글라스모피즘 클래스 (glassmorphism.module.css)
```css
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(150%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
}

.glassHover {
  transition: all 0.3s ease;
}

.glassHover:hover {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.12),
    rgba(255, 255, 255, 0.05)
  );
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: var(--glass-shadow-lg);
  transform: translateY(-2px);
}
```

#### 애니메이션 (animations.module.css)
```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fadeIn {
  animation: fadeIn 0.3s ease-in-out;
}
```

### 마이그레이션 순서

#### Phase 1: 기본 컴포넌트 (1순위)
- [ ] GlassButton (`.button`, `.buttonPrimary`, `.buttonSecondary`)
- [ ] GlassCard (`.card`, `.cardHover`)
- [ ] SessionProvider (스타일 없음)

#### Phase 2: 컨텐츠 컴포넌트 (2순위)
- [ ] BookCard (`.bookCard`, `.bookImage`, `.bookInfo`)
- [ ] 검색 결과 카드

#### Phase 3: 레이아웃 컴포넌트 (3순위)
- [ ] Dashboard Layout (`.navbar`, `.navBrand`, `.navLinks`)
- [ ] Main Content Area

#### Phase 4: 페이지 스타일 (4순위)
- [ ] Login/Signup (`page.module.css`)
- [ ] Dashboard Main (`page.module.css`)
- [ ] Books List (`page.module.css`)
- [ ] Book Search (`page.module.css`)

### 각 파일의 구조

#### 컴포넌트 예시 (GlassButton.module.css)
```css
.button {
  padding: 1rem 2rem;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  transition: all 0.3s ease;
}

.buttonPrimary {
  composes: button;
  background: linear-gradient(
    to right,
    rgba(168, 85, 247, 0.25),
    rgba(59, 130, 246, 0.25),
    rgba(6, 182, 212, 0.25)
  );
  color: white;
}

.buttonPrimary:hover {
  box-shadow: var(--glass-shadow-lg);
  transform: translateY(-2px);
}
```

#### TypeScript 컴포넌트 예시
```typescript
import styles from './GlassButton.module.css';

interface GlassButtonProps {
  variant?: 'primary' | 'secondary';
  className?: string;
  children: React.ReactNode;
}

export function GlassButton({
  variant = 'primary',
  className = '',
  children
}: GlassButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[`button${variant}`]} ${className}`}
    >
      {children}
    </button>
  );
}
```

### 의존성 변경

#### 제거 (package.json)
```bash
npm uninstall tailwindcss postcss autoprefixer
npm uninstall class-variance-authority clsx tailwind-merge
npm uninstall @tailwindcss/forms @tailwindcss/typography
npm uninstall @radix-ui/* (shadcn/ui 관련 모든 패키지)
```

#### 제거 (파일)
- `tailwind.config.js`
- `postcss.config.js`

### 주요 변경점

#### 1. 텍스트 색상 체계
- Tailwind: `text-lightSecondary`, `text-light` → CSS: 직접 색상 값 사용
- Tailwind: `text-gray-300` → CSS: `color: rgb(209 213 219);`

#### 2. 여백 체계
- Tailwind: `p-8`, `gap-6` → CSS: `padding: 2rem;`, `gap: 1.5rem;`

#### 3. 호버 & 포커스 효과
- Tailwind: `hover:bg-white/15` → CSS: 동적 변수 + `:hover` 선택자

#### 4. 그리드 레이아웃
- Tailwind: `grid grid-cols-1 md:grid-cols-2`
  → CSS: `display: grid; grid-template-columns: repeat(auto-fit, minmax(...));`

### 글라스모피즘 심화 표현

#### 다층 블러 효과
```css
.glassMultiLayer {
  background:
    radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px),
    linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
  backdrop-filter: blur(16px) brightness(1.1) saturate(150%);
}
```

#### 반응형 효과
```css
.glassResponsive {
  /* 데스크톱 */
  backdrop-filter: blur(16px);
}

@media (max-width: 768px) {
  /* 모바일 - 블러 감소 */
  .glassResponsive {
    backdrop-filter: blur(12px);
  }
}
```

---

## 구현 단계별 가이드

### Step 1: Next.js 프로젝트 초기화 및 의존성 설치

```bash
# 1. Next.js 프로젝트 생성
cd /Users/heeseon/CascadeProjects/windsurf-project
npx create-next-app@latest . --typescript --tailwind --eslint

# 2. 추가 패키지 설치
npm install @auth/core @auth/nextjs @prisma/client next-auth zod
npm install -D prisma typescript @types/node @types/react

# 3. 스타일링 관련 패키지
npm install class-variance-authority clsx tailwind-merge
npm install -D @tailwindcss/forms @tailwindcss/typography
```

### Step 2: Docker & PostgreSQL 설정

#### 2-1. docker-compose.yml 작성
프로젝트 루트 디렉토리에 `docker-compose.yml` 파일 생성 (아래 제공)

#### 2-2. Docker 컨테이너 시작
```bash
# PostgreSQL 컨테이너 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f db

# 컨테이너 중지 (필요시)
docker-compose down
```

#### 2-3. 연결 확인
```bash
# PostgreSQL 접속 확인
PGPASSWORD=testpass123 psql -h localhost -U bookuser -d bookdb -c "SELECT 1;"
```

### Step 3: Prisma 초기화 및 스키마 설정

#### 3-1. Prisma 초기화
```bash
# Prisma 프로젝트 초기화
npx prisma init

# .env.local에 DATABASE_URL 확인
# DATABASE_URL="postgresql://bookuser:testpass123@localhost:5432/bookdb?schema=public"
```

#### 3-2. schema.prisma 작성
`prisma/schema.prisma` 파일 생성 (아래 제공)

#### 3-3. DB 마이그레이션
```bash
# 스키마를 데이터베이스에 반영
npx prisma db push

# Prisma Studio 열기 (DB 관리 UI)
npx prisma studio
```

#### 3-4. Prisma 클라이언트 생성
```bash
# prisma/client 생성 (자동)
npx prisma generate
```

### Step 4: Auth.js 설정 (이메일/비밀번호 인증)

#### 4-1. Auth 설정 파일 생성
`src/lib/auth.ts` 파일 생성

```typescript
import { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = loginSchema.safeParse(credentials);
        if (!parsedCredentials.success) return null;

        const { email, password } = parsedCredentials.data;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
    signUp: "/signup",
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
```

#### 4-2. Auth.js 라우트 핸들러
`src/app/api/auth/[...nextauth]/route.ts` 생성

```typescript
import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
```

#### 4-3. 회원가입 페이지 구현
`src/app/(auth)/signup/page.tsx` 생성 - 이메일, 비밀번호 입력, 데이터베이스 저장

#### 4-4. 로그인 페이지 구현
`src/app/(auth)/login/page.tsx` 생성 - 이메일, 비밀번호 입력, Auth.js signIn() 호출

### Step 5: 네이버 도서 검색 API 프록시 구현

#### 5-1. API 키 발급
네이버 개발자 센터에서 API 키 발급 받기 (아래 별도 가이드 제공)

#### 5-2. .env.local 설정
```
NAVER_CLIENT_ID=your_client_id
NAVER_CLIENT_SECRET=your_client_secret
```

#### 5-3. API 프록시 라우트
`src/app/api/search/route.ts` 생성

```typescript
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "No query" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://openapi.naver.com/v1/search/book.json?query=${encodeURIComponent(query)}&display=20`,
      {
        headers: {
          "X-Naver-Client-Id": process.env.NAVER_CLIENT_ID!,
          "X-Naver-Client-Secret": process.env.NAVER_CLIENT_SECRET!,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Naver API error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}
```

### Step 6: 독서 기록 CRUD API 구현

#### 6-1. 책 저장 API
`src/app/api/books/route.ts`

```typescript
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, author, image, publisher, isbn, publishDate } =
    await request.json();

  const book = await prisma.book.create({
    data: {
      title,
      author,
      image,
      publisher,
      isbn,
      publishDate: new Date(publishDate),
      userId: session.user.id,
    },
  });

  return NextResponse.json(book, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const books = await prisma.book.findMany({
    where: { userId: session.user.id },
    include: {
      readingRecords: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(books);
}
```

#### 6-2. 독서 기록 CRUD
`src/app/api/books/[id]/reviews/route.ts` - 평점, 리뷰 저장

### Step 7: 프론트엔드 UI 구현

#### 7-1. Glassmorphism 스타일 컴포넌트
`src/components/glassmorphism/glass-card.tsx`

```typescript
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div
      className={`
        bg-white/10 backdrop-blur-md rounded-lg
        border border-white/20 shadow-xl
        ${className}
      `}
    >
      {children}
    </div>
  );
}
```

#### 7-2. 도서 검색 페이지
`src/app/dashboard/page.tsx` - 검색폼, 검색 결과, 책 추가 버튼

#### 7-3. 독서 기록 목록
`src/app/dashboard/books/page.tsx` - 저장된 책 목록, 평점/리뷰 표시

#### 7-4. 리뷰 폼
`src/components/review-form.tsx` - 평점 입력, 리뷰 텍스트, 읽은 날짜

---

## 데이터베이스 설계

### 스키마 다이어그램
```
┌─────────────────┐
│     User        │
├─────────────────┤
│ id (PK)         │
│ email           │
│ password        │
│ name            │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
         │ (1:N)
         │
    ┌────▼─────────────┐
    │      Book        │
    ├──────────────────┤
    │ id (PK)          │
    │ title            │
    │ author           │
    │ image            │
    │ publisher        │
    │ isbn             │
    │ publishDate      │
    │ userId (FK)      │
    │ createdAt        │
    │ updatedAt        │
    └────────┬─────────┘
             │
             │ (1:N)
             │
    ┌────────▼──────────────┐
    │  ReadingRecord        │
    ├───────────────────────┤
    │ id (PK)               │
    │ rating (1-5)          │
    │ review                │
    │ status (reading/done) │
    │ startDate             │
    │ finishDate            │
    │ bookId (FK)           │
    │ createdAt             │
    │ updatedAt             │
    └───────────────────────┘
```

### 테이블 설명

| 테이블 | 설명 | 필드 |
|--------|------|------|
| **User** | 사용자 정보 | id, email, password, name, createdAt, updatedAt |
| **Book** | 네이버 API에서 가져온 도서 정보 및 사용자의 책 | id, title, author, image, publisher, isbn, publishDate, userId, createdAt, updatedAt |
| **ReadingRecord** | 사용자의 독서 기록 (평점, 리뷰, 읽은 날짜) | id, rating, review, status, startDate, finishDate, bookId, createdAt, updatedAt |

---

## API 명세

### 인증 API

| Method | Endpoint | 설명 | 인증 |
|--------|----------|------|------|
| POST | `/api/auth/signup` | 회원가입 | X |
| POST | `/api/auth/signin` | 로그인 | X |
| POST | `/api/auth/signout` | 로그아웃 | O |
| GET | `/api/auth/session` | 현재 세션 | O |

### 도서 검색 API

| Method | Endpoint | 설명 | 쿼리/바디 |
|--------|----------|------|-----------|
| GET | `/api/search` | 네이버에서 도서 검색 | `query=keyword` |

### 책 관리 API

| Method | Endpoint | 설명 | 인증 |
|--------|----------|------|------|
| GET | `/api/books` | 사용자의 책 목록 조회 | O |
| POST | `/api/books` | 책 저장 | O |
| GET | `/api/books/[id]` | 책 상세 조회 | O |
| PUT | `/api/books/[id]` | 책 정보 수정 | O |
| DELETE | `/api/books/[id]` | 책 삭제 | O |

### 독서 기록 API

| Method | Endpoint | 설명 | 인증 |
|--------|----------|------|------|
| GET | `/api/books/[id]/reviews` | 독서 기록 조회 | O |
| POST | `/api/books/[id]/reviews` | 독서 기록 생성 | O |
| PUT | `/api/books/[id]/reviews/[recordId]` | 독서 기록 수정 | O |
| DELETE | `/api/books/[id]/reviews/[recordId]` | 독서 기록 삭제 | O |

---

## 환경 설정

### .env.local 설정
```
# Database
DATABASE_URL="postgresql://bookuser:testpass123@localhost:5432/bookdb?schema=public"

# Auth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Naver API
NAVER_CLIENT_ID="your_naver_client_id"
NAVER_CLIENT_SECRET="your_naver_client_secret"

# Node
NODE_ENV="development"
```

### NEXTAUTH_SECRET 생성
```bash
openssl rand -base64 32
```

---

## 배포 가이드

### 로컬 개발 환경 실행

```bash
# 1. Docker로 PostgreSQL 시작
docker-compose up -d

# 2. 환경변수 설정
cp .env.example .env.local
# .env.local 수정 (NAVER_CLIENT_ID, NEXTAUTH_SECRET 등)

# 3. 의존성 설치
npm install

# 4. DB 마이그레이션
npx prisma db push

# 5. 개발 서버 시작
npm run dev

# 브라우저에서 http://localhost:3000 접속
```

### 프로덕션 배포 (참고)
- **호스팅**: Vercel, Railway, Heroku 등
- **DB**: AWS RDS, Railway PostgreSQL, Supabase 등
- **환경변수**: 배포 플랫폼에서 설정
- **Docker 이미지**: 필요시 구성

---

## 추가 리소스

- [Next.js 공식 문서](https://nextjs.org/docs)
- [Prisma ORM 문서](https://www.prisma.io/docs)
- [Auth.js v5 문서](https://authjs.dev)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [네이버 API 문서](https://developers.naver.com/docs/common/openapiguide/errorcode.md)

---

## 다음 단계

### UI/UX 개선 완료 (✅ 완료)
1. ✅ **글로벌 스타일 개선** (Tailwind CSS 기반 모던 & 미니멀 디자인)
2. ✅ **버튼 컴포넌트 개선**
3. ✅ **카드 컴포넌트 개선**
4. ✅ **책 카드 컴포넌트 개선**
5. ✅ **로그인/회원가입 페이지 개선**
6. ✅ **대시보드 레이아웃 개선**
7. ✅ **모든 페이지 UX 최적화**

### CSS Modules 마이그레이션 (⏳ 예정)
1. ⏳ **Phase 1: 기본 컴포넌트 마이그레이션** (GlassButton, GlassCard)
2. ⏳ **Phase 2: 컨텐츠 컴포넌트 마이그레이션** (BookCard)
3. ⏳ **Phase 3: 레이아웃 컴포넌트 마이그레이션** (Navigation, Dashboard)
4. ⏳ **Phase 4: 페이지 스타일 마이그레이션**
5. ⏳ **Tailwind CSS 및 shadcn/ui 완전 제거**

### 글라스모피즘 심화 (⏳ 예정)
1. ⏳ **CSS 변수 시스템 구축**
2. ⏳ **다층 블러 효과 구현**
3. ⏳ **반응형 효과 최적화**
4. ⏳ **최종 테스트 및 성능 검증**

모든 단계가 완료되면 최종 배포를 진행할 수 있습니다!
