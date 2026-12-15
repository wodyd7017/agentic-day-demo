# Implementation Plan: 설비 다운타임·안전 현황판

**Branch**: `proto/equipment-downtime-safety` | **Date**: 2026-12-15 | **Spec**: [명세](spec.md)

**승인**: [Q-005](../../docs/OPEN_QUESTIONS.md#q-005--설비-다운타임안전-현황판-구현-계획-승인-2026-12-15), 2026-12-15.

## Summary

기존 품질 화면에서 `/equipment`로 이동해 배치별 다운타임 비율과 안전사고 건수를 본다. 선택한 수치가 큰 순으로 20건씩 표시한다. 각 배치에서 다운타임과 안전사고에 각각 점검 내용을 한 번 기록하고, 등록된 내용은 읽기 전용으로 다시 본다.

## Technical Context

- **언어와 화면**: 기존 Node.js 22 이상, TypeScript 6.0.3, Next.js 16.5.1 App Router, React 19.3.1, `@repo/ui` 0.0.1. 새 패키지 없음.
- **저장·연동**: 기존 Postgres 17.12 및 `pg` 8.23.1. 기존 WireMock 3.13.2는 품질 화면에만 필요하다. 기존 환경변수 외 추가 설정 없음.
- **대상과 규모**: Codespace의 단일 웹 앱, 3,240개 배치, 배치당 최대 두 티켓. 서버가 전체를 정렬한 뒤 요청된 페이지를 조회하며 티켓 때문에 배치가 중복 표시되지 않는다.
- **검증**: 기존 빌드·타입·린트, Compose 상태, `psql` 대조, 실제 화면과 등록의 수동 검증. 새 테스트 모음 없음.

## Constitution Check

- **한 번에 시제품**: Q-004를 명세와 문서에 반영했다. Q-005 승인 전 앱이나 DB를 바꾸지 않는다.
- **기존 대역 재사용**: 앱과 공급 서비스는 기존 구성을 유지한다. CSV를 다시 적재하지 않고, 초기화된 DB에는 티켓 표만 추가한다. 챗봇의 읽기 전용 계정은 티켓 표를 읽지 못한다.
- **디자인 시스템**: 기존 카드, 버튼, 링크, 표, 대화상자, 입력칸을 사용한다. 1280px과 390px에서 조작과 읽기가 가능한지 확인한다.
- **설계 후 재검토**: 새 외부 서비스, 비밀 값, 화면 라이브러리, 업무 규칙이 없다. 승인 뒤 데모를 검증하고 별도 PR로 검토를 요청한다. 예외 없음.

## Project Structure

```text
specs/003-equipment-downtime-safety/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/equipment.md
├── quickstart.md
└── tasks.md

app/src/
├── app/page.tsx
├── app/equipment/
│   ├── page.tsx
│   ├── equipment-batch-list.tsx
│   ├── ticket-actions.ts
│   └── ticket-dialog.tsx
└── lib/equipment-inspection.ts
db/init/003-equipment-inspection-tickets.sql
scripts/demo.sh
```

**Structure Decision**: 기존 앱의 조회·서버 작업·폼 패턴을 따른다. `/equipment`에서 품질 화면으로 돌아가는 링크를 둔다. 기본은 다운타임 비율 높은 순이며, 동률은 배치 번호 오름차순이다. 정렬을 바꾸면 첫 페이지로 돌아간다. 새 DB 초기화와 기존 DB 시작에 동일한 반복 실행 가능 SQL을 사용한다.

## 범위 밖

경고 및 기준 필터, 설비별·기간별 보기, 티켓 수정·삭제·상태 변경, 기존 품질 판정·시정조치·챗봇의 변경.
