# 구현 계획: 공급사 품질·납기 스코어카드

**Branch**: `proto/supplier-scorecard` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

## 요약

기존 대시보드에서 별도 스코어카드로 이동한다. 기존 DB의 배치별 공급사 품질·납기 지연과 주의 이유를 보고, 같은 DB에 배치별 개선 요청 한 건을 남기거나 수정한다. [Q-004](../../docs/OPEN_QUESTIONS.md) 기준을 사용하며 [Q-005](../../docs/OPEN_QUESTIONS.md) 승인 후 구현한다.

## 기술 환경

- **언어·의존성**: TypeScript 6.0.3, Next.js 16.5.1 App Router, React 19.3.1, `pg` 8.23.1, `zod` 4.6.7, `@repo/ui`. 새 의존성 없음.
- **저장**: 기존 Postgres 17.12의 3,240개 배치를 그대로 사용한다. 별도 요청 테이블은 새 DB에서 초기화하고, 기존 DB에는 같은 SQL을 안전하게 재적용한다.
- **화면**: `/supplier-scorecard`, 배치 번호 순 20건씩. 넓은 화면은 표, 좁은 화면은 같은 정보의 세로 목록을 사용한다. 주의 이유를 텍스트로 표시한다. 페이지 본문뿐 아니라 페이지 이동과 입력 창도 390px/1280px에서 확인한다.
- **실행·검증**: 현재 저장소의 Codespace에서 `scripts/demo.sh`로 실행한다. 기존 품질 기준 WireMock은 유지한다. 자동 테스트 모음 추가 없이 빌드·타입·린트와 [직접 확인](quickstart.md)을 수행한다.

## 헌법 확인

설계 전·후 모두 충족한다. 구현은 한 번의 계획 승인 후 시작한다. 외부 연동을 추가하지 않고 기존 Postgres와 WireMock을 재사용한다. `ui/`의 테마·토큰·컴포넌트를 사용한다. 기존 챗봇의 읽기 범위와 시정조치 동작을 유지하고, DB 행 수·기능 동작을 확인한 뒤 PR을 연다. 예외 없음.

## 프로젝트 구조

```text
specs/003-supplier-scorecard/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/scorecard.md
└── tasks.md
app/src/
├── app/page.tsx                                # 스코어카드 링크
├── app/supplier-scorecard/page.tsx              # 별도 화면과 페이지 이동
├── app/supplier-scorecard/improvement-form.tsx  # 요청 편집 창
├── app/supplier-scorecard/actions.ts           # 조회·저장
├── lib/supplier-scorecard.ts                   # 배치 조회와 주의 판정
└── lib/supplier-improvement-requests.ts        # 요청 읽기·쓰기
db/init/003-supplier-improvement-requests.sql   # 추가 테이블 정의 및 권한 설정
scripts/demo.sh                                 # 이미 초기화한 DB에도 위 SQL 적용
```

기존 앱과 DB에 경로·테이블만 추가한다. 용어·기능 지도·구성 문서는 실제 구현에 맞춰 갱신한다.
