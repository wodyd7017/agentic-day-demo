# Tasks: 설비 다운타임·안전 현황판

**입력**: [명세](spec.md), [계획](plan.md), [데이터 모델](data-model.md), [조작 약속](contracts/equipment.md), [설계 결정](research.md), [데모 확인](quickstart.md)

**시작 조건**: Q-005 승인. 새 테스트 모음이나 패키지는 추가하지 않는다.

## 1. 준비

- [ ] T001 `specs/003-equipment-downtime-safety/plan.md`의 승인 기록을 확인하고 `compose.yaml`, `db/init/002-load.sql`, `scripts/demo.sh`의 기존 서비스와 적재 흐름을 유지할 기준을 확인한다.

## 2. 공통 기반

- [ ] T002 `db/init/003-equipment-inspection-tickets.sql`에 [데이터 모델](data-model.md#설비-점검-티켓-equipment_inspection_tickets-신규)의 `equipment_inspection_tickets.batch_id`, `equipment_inspection_tickets.inspection_type`, `equipment_inspection_tickets.inspection_text`와 복합 기본키를 구현하고, 챗봇 계정에 새 표 읽기 권한이 없도록 한다.
- [ ] T003 `scripts/demo.sh`에서 Compose 준비 직후, 이미 앱이 실행 중인지 확인하기 전에 T002의 SQL을 재실행 가능하게 적용한다. SQL 실패 시 실행을 중단하고 데이터 볼륨은 유지한다.

## 3. US1 — 먼저 볼 배치 찾기 (P1)

**독립 확인**: 품질 화면 링크에서 이동해 두 정렬 첫 행과 다음 페이지를 DB 조회와 대조한다.

- [ ] T004 [P] [US1] `app/src/lib/equipment-inspection.ts`에서 [데이터 모델](data-model.md#생산-배치-production_batches-기존)의 `production_batches.batch_id`, `production_batches.downtime_percentage`, `production_batches.safety_incidents`를 기존 타입에 맞춰 조회하고 허용된 두 정렬, 동률 순서, 20행 페이지를 구현한다.
- [ ] T005 [P] [US1] `app/src/app/page.tsx`에 설비 현황판 링크를 추가하되 기존 품질 화면 동작을 유지한다.
- [ ] T006 [US1] `app/src/app/equipment/page.tsx`, `app/src/app/equipment/equipment-batch-list.tsx`에서 제목, 품질 화면으로 돌아가는 링크, 두 정렬, 원본 수치, 페이지 조작, 빈 목록과 조회 실패를 기존 `ui/`로 제공한다. 정렬을 바꾸면 첫 페이지로 이동한다.

## 4. US2 — 설비 점검 티켓 남기기 (P2)

**독립 확인**: 한 배치의 두 항목에 서로 다른 내용을 등록한 뒤 다시 열어 내용을 대조한다. 공백과 중복 등록은 저장되지 않는다.

- [ ] T007 [US2] `app/src/lib/equipment-inspection.ts`에 항목별 등록 여부와 본문 조회, 충돌 시 덮어쓰지 않는 등록을 추가한다. 한 배치가 목록에서 여러 행으로 늘어나지 않게 하고 중복과 없는 배치를 구별한다.
- [ ] T008 [US2] `app/src/app/equipment/ticket-actions.ts`에서 배치 번호·항목·점검 내용을 데이터 모델에 맞춰 검증한다. 조회·등록의 사용자 오류와 DB 오류를 알리고, 등록 성공 시 현황판을 갱신한다.
- [ ] T009 [US2] `app/src/app/equipment/ticket-dialog.tsx`, `app/src/app/equipment/equipment-batch-list.tsx`에서 항목별 등록과 읽기 전용 보기를 기존 `ui/`로 연결한다. 입력 중·저장 중·성공·실패를 구별하고 저장 후 같은 정렬과 페이지를 유지한다.

## 5. 마무리와 전달

- [ ] T010 [P] `docs/ARCHITECTURE.md`, `docs/FEATURE_MAP.md`, `docs/DOMAIN.md`, `docs/GLOSSARY.md`를 실제 동작과 일치시키고 계획 표시를 갱신한다.
- [ ] T011 [P] `specs/003-equipment-downtime-safety/quickstart.md`대로 기존 빌드·타입·린트를 실행한다. Codespace에서 `scripts/demo.sh` 실행 뒤 두 서비스, DB 행 수·내용·권한, 두 화면과 F-01~F-06, 1280px·390px에서 조작을 확인한다.
- [ ] T012 `specs/003-equipment-downtime-safety/tasks.md`에 완료 상태를 기록하고 브랜치를 푸시한다. PR에서 승인을 요청하고, `.scratch/handback.md`에 여는 방법과 첫 조작을 남긴다.

## 순서와 병렬 작업

T001 → T002 → T003 → US1 → US2 → 마무리. US1의 T004·T005는 서로 다른 파일에서 병렬로 작업할 수 있다. US2는 US1의 목록에 연결하고 T007 → T008 → T009 순서로 진행한다. 두 이야기가 끝나면 T010과 T011을 병행할 수 있다. T012는 둘 다 끝난 뒤 진행한다.

## 구현 전략

먼저 US1을 완성해 기존 데이터와 정렬을 대조한다. 그 위에 US2를 연결해 항목별 저장·재조회를 검증한다. 두 이야기 모두 준비된 한 번의 시제품으로 전달한다.
