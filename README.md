# Math-Mixer Pro (MVP)

AI 창의·융합 수학 문제 생성 플랫폼. PRD의 Phase 1 MVP 구현입니다.

## 기능

- 학년 / 수학 개념 / 난이도(기본·응용·심화) 입력
- Claude로 융합 주제 4개 추천 → 선택 시 문제(지문·문제·정답·해설) 자동 생성
- Gemini `gemini-3.1-flash-image-preview`(Nano Banana)로 삽화 병렬 생성
- 결과 텍스트 인라인 편집 · 이미지 재생성
- 로컬 보관함(IndexedDB) — 폴더 / 태그 / 갤러리 뷰
- 선택한 문제 묶어 A4 PDF로 인쇄·저장

## 실행

```bash
npm install
npm run dev
# http://localhost:3000
```

처음 접속하면 우측 상단 `⚙ 설정`에서 API 키를 입력하세요. 키는 브라우저
localStorage에만 저장되고, 요청 시 Next.js API 라우트 헤더로만 전달됩니다
(서버 영구 저장 없음).

- Anthropic API Key: 텍스트 생성(Claude)
- Gemini API Key: 이미지 생성(Nano Banana 2)

## 스택

- Next.js 14 (App Router) + TypeScript + Tailwind
- IndexedDB (`idb`) 기반 로컬 보관함
- Anthropic Messages API / Google Generative Language API
