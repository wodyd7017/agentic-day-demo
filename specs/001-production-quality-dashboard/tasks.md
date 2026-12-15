# 작업: 생산 품질 대시보드

모든 작업은 Q-002 승인 후 시작한다. 새 테스트 스위트 대신 [데모 확인](quickstart.md)을 수행한다.

## Phase 1: 공통 준비

- [X] T001 `app/.env.example`, `app/src/config/env.ts`, `app/next.config.mjs`, `app/package.json`, `ui/package.json`에 필요한 채팅 설정과 고정 버전 의존성을 추가하고 서버 비밀은 브라우저에 노출하지 않는다.

## Phase 2: 공통 기반

- [X] T002 [P] `db/init/000-readonly-role.sql`에 앱과 구분된 `app_readonly` 역할, 읽기 권한과 트랜잭션 읽기 전용 기본값 및 시간 제한을 추가한다.
- [X] T003 [P] `db/init/001-schema.sql`에 배치·시정조치 테이블을 정의한다. [data-model.md](data-model.md)에 정의된 `production_batches.batch_id`, `production_batches.production_volume`, `production_batches.production_cost`, `production_batches.supplier_quality`, `production_batches.delivery_delay`, `production_batches.defect_rate`, `production_batches.quality_score`, `production_batches.maintenance_hours`, `production_batches.downtime_percentage`, `production_batches.inventory_turnover`, `production_batches.stockout_rate`, `production_batches.worker_productivity`, `production_batches.safety_incidents`, `production_batches.energy_consumption`, `production_batches.energy_efficiency`, `production_batches.additive_process_time`, `production_batches.additive_material_cost`, `production_batches.defect_status`, `corrective_actions.batch_id`, `corrective_actions.action_text`, `corrective_actions.status`를 적용한다.
- [X] T004 [P] [연동 계약](contracts/interfaces.md#품질-기준-api)에 맞춰 `mocks/api/mappings/quality-standards.json`, `mocks/api/__files/quality-standards.json`과 필요한 `compose.yaml` 상태 확인을 추가한다.
- [X] T005 `db/init/002-load.sql`에서 `data/manufacturing_defect_dataset.csv`의 17개 열을 `COPY`로 적재한다. [data-model.md](data-model.md)의 `production_batches.batch_id`는 DB에서 부여한다.
- [X] T006 `app/src/lib/quality-standards.ts`에서 API 응답의 허용 집계·필드·비교 연산을 검증하고 위험 경계를 요약·목록·챗봇이 공용으로 사용할 수 있게 한다.

## Phase 3: US1 — 품질 현황 요약 (P1, MVP)

**독립 확인**: 지표 네 개를 DB 집계와 비교한다. 대역의 정의를 변경하면 결과가 따라 바뀌거나 유효하지 않은 정의에 오류가 표시된다.

- [X] T007 [US1] `app/src/lib/quality-metrics.ts`에서 허용 목록으로 평균·개수·합계 DB 쿼리를 생성하고 빈 평균과 기준 오류를 처리한다.
- [X] T008 [US1] `app/src/app/page.tsx`, `app/src/app/quality-summary.tsx`에 한국어 제목과 네 지표 카드, 단위, 평균 경고 및 오류 상태를 보여준다.

## Phase 4: US2 — 목록과 위험 배치 (P1)

**독립 확인**: 전체 3,240건과 위험 740건을 확인하고 필터 변경 후 다음 페이지를 열 수 있다.

- [X] T009 [US2] `app/src/lib/production-batches.ts`에서 배치 번호 순서로 페이지를 조회하고 위험 필터와 전체 건수를 계산한다.
- [X] T010 [US2] `app/src/app/batch-list.tsx`, `app/src/app/page.tsx`에 한국어 배치 표, 위험 배지, 필터, 페이지 이동 및 결과 없음·기준 오류 상태를 연결한다.

## Phase 5: US3 — 시정조치 등록·수정 (P1)

**독립 확인**: 한 배치의 조치를 등록하고 다시 연 다음 상태와 내용을 수정한다. 새로고침해도 수정값이 유지되며 빈 내용은 거부한다.

- [X] T011 [US3] `app/src/lib/corrective-actions.ts`, `app/src/app/capa-actions.ts`에서 [data-model.md](data-model.md)의 `corrective_actions.batch_id`, `corrective_actions.action_text`, `corrective_actions.status`를 검증하며 조회·저장 오류를 전달한다.
- [X] T012 [US3] `app/src/app/capa-form.tsx`, `app/src/app/batch-list.tsx`에 기존 값을 보여주는 조치 폼과 저장 결과를 연결한다.

## Phase 6: US4 — 데이터 챗봇 (P2)

**독립 확인**: 평균 질문의 수치와 위험 배치 질문 표의 총건수를 DB와 비교하고 다음 페이지를 연다. 조치 기록 조회는 차단한다.

- [X] T013 [P] [US4] `ui/src/components/generative-catalog/`와 `ui/src/components/generative-view/`에 허용된 화면 블록과 조회 ID로 페이지를 여는 표를 추가한다.
- [X] T014 [P] [US4] `app/src/lib/readonly-db.ts`, `app/src/lib/saved-queries.ts`, `app/src/lib/ui-notes.ts` 및 `app/src/app/api/rows/route.ts`에 허용 필드·집계의 읽기 전용 조회와 ID 기반 페이지를 구현한다.
- [X] T015 [US4] `app/src/lib/generate-ui.ts`, `app/src/app/api/chat/route.ts`에서 Codespace Copilot 연결, 최근 질문, 조회 및 화면 구성 검증을 연결한다. 모델에 비밀과 CAPA를 제공하지 않고 오류는 명시한다.
- [X] T016 [US4] `ui/src/components/chat-widget/`, `app/src/app/layout.tsx`에 열린 상태의 초점 관리와 오류·로딩 상태를 포함한 오른쪽 아래 챗봇을 연결한다.

## Phase 7: 교차 검증과 전달

- [X] T017 `scripts/demo.sh`로 시작한 뒤 [quickstart.md](quickstart.md)에 따라 모든 기능, DB 적재와 읽기 제약, 모바일 화면, 빌드·타입·린트를 확인하고 실패를 수정한다.
- [ ] T018 `docs/ARCHITECTURE.md`, `docs/FEATURE_MAP.md`를 실제 동작과 맞춘 뒤 브랜치를 푸시하고 PR 및 `.scratch/handback.md`에 사용법과 범위를 남긴다.

## 의존성과 병렬 예시

- T001 다음 공통 기반을 준비한다. T002–T004는 서로 독립이며 T005는 T003, T006은 T004에 의존한다.
- US1의 T007과 US2의 T009는 공통 기반 완성 후 병렬로 작업할 수 있지만 페이지 연결은 같은 `page.tsx`에서 순서대로 한다. US2의 데이터 작업과 US3의 서버 저장 작업도 병렬로 할 수 있고, US3 폼은 US2 목록과 저장 작업이 끝난 뒤 연결한다.
- US4 블록(T013)과 읽기 조회(T014)는 공통 기반 이후 병렬로 준비할 수 있다. T015 후 T016을 연결한다. T017–T018은 모든 흐름이 완성된 뒤 순차 실행한다.

## 구현 전략

US1을 첫 동작 확인 지점으로 삼고 US2·US3과 US4를 이어 붙여, 승인된 네 기능 전체를 한 번의 시제품으로 전달한다.
