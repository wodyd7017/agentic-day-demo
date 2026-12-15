# 구현 계획: 생산 품질 대시보드

**브랜치**: `proto/production-quality-dashboard` | **날짜**: 2026-12-15 | **명세**: [spec.md](spec.md)

## Summary

한 화면에서 지표 네 개와 위험 배치 목록을 보여주고 배치별 시정조치를 저장한다.
품질 기준 API 대역에서 지표 정의와 위험 경계를 한 번 받아 요약·목록·챗봇이 같은 뜻으로 계산한다.
오른쪽 아래 챗봇은 허용된 배치 데이터로 숫자나 페이지가 있는 표를 제공한다.

## Technical Context

- **언어·스택**: 기존 Yarn 워크스페이스, Next.js 16.5.1 App Router, React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1, Zod 4.6.7. 챗봇 의존성은 설치 시 검증한 버전으로 고정한다.
- **저장**: Docker Compose의 PostgreSQL 17.12. CSV는 첫 DB 초기화 때 적재하며 CAPA는 같은 DB의 별도 테이블이다.
- **연동**: WireMock 3.13.2가 품질 기준 API를 대체한다. 챗봇의 화면 구성에는 Codespace의 Copilot 연결을 사용한다.
- **화면**: 기존 `@repo/ui` 카드·버튼·배지·표·입력·대화상자와 디자인 토큰을 사용한다. 1280px에서는 요약과 표를, 390px에서는 지표를 줄바꿈하고 표 내부만 스크롤한다. 챗봇은 닫았을 때 화면 작업을 가리지 않고 열었을 때 뷰포트 안에 맞춘다.
- **범위·성능**: 대시보드 1개, 제공 CSV 3,240행. 목록과 챗봇 표는 서버에서 20행씩 조회한다. 별도 처리량 목표나 신규 테스트 스위트 없이 빌드·타입·린트와 [데모 검증](quickstart.md)을 수행한다.

## Constitution Check

사전·설계 후 통과: 승인 전에는 계획 산출물만 변경한다. 기존 Codespace, 디자인 시스템,
Postgres 및 WireMock을 사용한다. 챗봇은 읽기 전용이며 검증 방법을 명시했다. 예외 없음.

## Project Structure

```text
specs/001-production-quality-dashboard/
├── spec.md, plan.md, research.md, data-model.md
├── contracts/interfaces.md
├── quickstart.md
└── tasks.md
app/src/
├── app/                 # 대시보드, CAPA 저장, 챗봇/페이지 조회
├── config/env.ts        # DB, 품질 기준 API, Copilot 설정
└── lib/                 # 품질 기준, 쿼리, 읽기 전용 채팅
ui/src/components/       # 기존 UI 및 챗봇 위젯/답변 블록
data/                    # 제공 CSV 원본
db/init/                 # 읽기 전용 역할, 스키마, COPY
mocks/api/               # 품질 기준 WireMock
scripts/demo.sh          # 기존 데모 실행 경로
```

**선택**: 기존 Next.js 앱에 화면과 서버 경로를 추가한다. 별도 백엔드나 디자인 라이브러리는 도입하지 않는다.
