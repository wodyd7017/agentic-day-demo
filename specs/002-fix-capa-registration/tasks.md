# Tasks: 시정조치 등록 오류 수정

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Phase 1: Setup

- [ ] T001 Q-003 승인 기록을 `docs/OPEN_QUESTIONS.md`에 남긴다.

## Phase 2: Foundational

- [ ] T002 `scripts/demo.sh`로 기존 데모를 준비하고, `.scratch/app.log`에서 로컬 전달 주소와 Codespace 주소 불일치로 생긴 조회 실패를 확인한다.

## Phase 3: User Story 1 - 배치 시정조치 등록과 수정 (P1)

**독립 확인**: 미등록 배치에 조치를 저장하고, 다시 열어 내용을 확인한 뒤 완료로 바꾼다.

- [ ] T003 [US1] `app/next.config.mjs`에서 Codespace 데모의 정확한 로컬 호스트 및 포트만 허용한다. `app/src/app/capa-actions.ts`의 기존 조회·저장 처리와 [데이터 모델](data-model.md)의 `생산 배치.배치 번호`, `시정조치.내용`, `시정조치.상태` 제약은 유지한다.
- [ ] T004 [US1] `specs/002-fix-capa-registration/quickstart.md`에 따라 전달 경로의 빈 폼, 신규 저장, 수정, 재조회와 정상 접속 경로를 확인한다.

## Final Phase: Polish & Handoff

- [ ] T005 [P] `app/package.json`에 정의된 빌드·타입·린트를 확인하고 기존 대시보드 기능과 대역의 상태를 검증한다.
- [ ] T006 [P] 최종 적용된 접속 설정의 범위를 `docs/ARCHITECTURE.md`에 기록한다.
- [ ] T007 수정 사항을 기존 PR에 올리고 결과를 `.scratch/handback.md`에 기록한다.

## Dependencies & Execution

T001 → T002 → T003 → T004. T003 이후 빌드·타입·린트와 문서 정리는 독립적으로 진행할 수 있다. T007은 T004–T006 완료 후 진행한다.

첫 전달 범위는 US1 전체이며 추가 화면이나 데이터 변경은 없다.
