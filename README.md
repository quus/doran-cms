# Family Today

Google Drive를 CMS로 사용하는 가족 홈페이지. 블로그와 문서를 Google Drive에서 작성하면 자동으로 웹사이트에 반영됩니다.

## 기술 스택

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4 + `@tailwindcss/typography`
- **i18n**: next-intl (한국어, English, 日本語)
- **CMS**: Google Drive API (Markdown + Google Docs)
- **Deployment**: Vercel (Seoul `icn1`)

## 프로젝트 구조

```
src/
├── app/
│   ├── layout.tsx              # 루트 레이아웃 (globals.css만 import)
│   ├── not-found.tsx           # 루트 404 폴백
│   ├── robots.ts
│   ├── sitemap.ts              # 다국어 sitemap (hreflang 포함)
│   ├── globals.css
│   └── [locale]/               # 다국어 라우팅 (ko, en, ja)
│       ├── layout.tsx          # locale 레이아웃 (Header/Footer/Provider)
│       ├── page.tsx            # 홈페이지
│       ├── not-found.tsx       # 번역된 404
│       ├── blog/
│       │   ├── page.tsx        # 블로그 목록
│       │   └── [slug]/page.tsx # 블로그 글
│       └── docs/
│           ├── page.tsx        # 문서 목록
│           └── [...slug]/page.tsx  # 문서 상세
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 네비게이션, 다크모드, 언어 전환
│   │   ├── Footer.tsx          # 푸터
│   │   ├── Navigation.tsx      # 네비게이션 아이템 정의
│   │   └── Sidebar.tsx         # 문서 사이드바 (트리 구조)
│   ├── mdx/
│   │   └── MDXContent.tsx      # HTML 콘텐츠 렌더링
│   └── ui/
│       ├── Breadcrumbs.tsx
│       ├── Card.tsx
│       ├── Container.tsx
│       ├── LanguageSwitcher.tsx # 언어 전환 드롭다운
│       ├── TableOfContents.tsx
│       └── Tag.tsx
├── i18n/
│   ├── routing.ts              # locale 정의 (ko, en, ja)
│   ├── request.ts              # 서버 사이드 메시지 로딩
│   └── navigation.ts           # locale-aware Link, usePathname, useRouter
├── lib/
│   ├── site-config.ts          # FAMILY_NAME, SITE_NAME 환경변수 헬퍼
│   ├── date-utils.ts           # locale별 날짜 포맷 (date-fns)
│   ├── blog/get-posts.ts       # 블로그 데이터 조회
│   ├── docs/
│   │   ├── get-docs.ts         # 문서 데이터 조회
│   │   └── build-tree.ts       # 문서 트리 구조 생성
│   ├── content/                # 콘텐츠 파이프라인
│   │   ├── pipeline.ts         # Google Drive → 파싱 → 캐싱
│   │   ├── types.ts
│   │   ├── parse-markdown.ts
│   │   ├── parse-google-doc.ts
│   │   ├── image-processor.ts
│   │   └── cache.ts
│   └── google-drive/           # Google Drive API 클라이언트
│       ├── client.ts
│       ├── types.ts
│       ├── fetch-files.ts
│       ├── fetch-content.ts
│       └── fetch-images.ts
├── middleware.ts                # next-intl locale 감지/리다이렉트
messages/
├── ko.json                     # 한국어 번역
├── en.json                     # English translations
└── ja.json                     # 日本語翻訳
```

## 다국어(i18n) 아키텍처

- **URL 기반 라우팅**: `/ko/blog`, `/en/blog`, `/ja/blog`
- **기본 locale**: `ko` (한국어)
- **자동 리다이렉트**: `/` 접속 시 브라우저 언어에 따라 locale 리다이렉트
- **콘텐츠는 언어 독립적**: Google Drive 콘텐츠는 번역하지 않고, UI 문자열만 번역
- **LanguageSwitcher**: 헤더에서 실시간 locale 전환

번역 키는 네임스페이스별로 관리:
`Navigation`, `HomePage`, `BlogPage`, `BlogPost`, `DocsPage`, `DocsDetail`, `NotFound`, `Footer`, `Sidebar`, `TableOfContents`, `Metadata`, `Common`

## 환경변수

`.env.example`을 `.env.local`로 복사하여 설정:

```bash
cp .env.example .env.local
```

| 변수 | 설명 | 필수 |
|------|------|------|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Google 서비스 계정 이메일 | Yes |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | 서비스 계정 비공개 키 | Yes |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Drive 루트 폴더 ID | Yes |
| `GOOGLE_DRIVE_BLOG_FOLDER_ID` | 블로그 폴더 ID | Yes |
| `GOOGLE_DRIVE_DOCS_FOLDER_ID` | 문서 폴더 ID | Yes |
| `NEXT_PUBLIC_SITE_URL` | 사이트 URL | No |
| `NEXT_PUBLIC_SITE_NAME` | 사이트 이름 | No |
| `NEXT_PUBLIC_FAMILY_NAME` | 가족 이름 (기본값: `Family`) | No |

`NEXT_PUBLIC_FAMILY_NAME`을 설정하면 사이트 전체에서 `[Family Name] Today` 형태로 표시됩니다.

## 시작하기

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

개발 서버 실행 후:
- `http://localhost:3000` → 기본 locale(`/ko`)로 리다이렉트
- `http://localhost:3000/en` → 영어
- `http://localhost:3000/ja` → 일본어

## 콘텐츠 관리

Google Drive에 Markdown 파일 또는 Google Docs를 작성하면 빌드 시 자동으로 가져옵니다.

- **블로그**: `GOOGLE_DRIVE_BLOG_FOLDER_ID` 폴더에 파일 추가
- **문서**: `GOOGLE_DRIVE_DOCS_FOLDER_ID` 폴더에 파일 추가 (하위 폴더로 섹션 구분)

Markdown frontmatter 예시:
```yaml
---
title: "글 제목"
date: "2024-01-01"
author: "작성자"
tags: ["태그1", "태그2"]
excerpt: "요약"
---
```

## 배포

Vercel에 연결하면 `main` 브랜치 push 시 자동 배포됩니다. `vercel.json`에 Seoul 리전(`icn1`) 및 보안 헤더가 설정되어 있습니다.
