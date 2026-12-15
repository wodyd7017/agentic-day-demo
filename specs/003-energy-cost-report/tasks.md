# 작업 목록: 생산단가 vs 에너지 효율 리포트

**입력**: [명세](spec.md), [구현 계획](plan.md), [데이터 모델](data-model.md), [화면 계약](contracts/report.md), [확인 절차](quickstart.md)

## 1. 준비

- [ ] T001 승인 후 `compose.yaml`의 기존 서비스를 시작하고 `data/manufacturing_defect_dataset.csv`의 3,240행과 DB 건수를 비교한다. 기존 시정조치 보존 여부를 대조할 수 있도록 현재 상태를 확인한다.

## 2. 공통 기반

- [ ] T002 `db/init/003-energy-saving-tasks.sql`에서 [data-model.md](data-model.md)의 `energy_saving_tasks.batch_id`, `energy_saving_tasks.task_text`, `energy_saving_tasks.status` 제약을 적용하는 반복 실행 가능한 테이블 정의를 추가한다.
- [ ] T003 `scripts/demo.sh`에서 서비스가 준비되면 `db/init/003-energy-saving-tasks.sql`을 기존 볼륨에도 적용하고 오류 시 앱 실행 전에 중단한다.

## 3. US1 — 저효율 배치 비교 (P1)

**독립 확인**: 810개 배치가 41페이지에 나오고 경계값이 포함된다. 세 배치의 단가와 효율이 원본과 일치한다.

- [ ] T004 [P] [US1] `app/src/lib/energy-report.ts`에 [data-model.md](data-model.md)의 `production_batches.batch_id`, `production_batches.production_volume`, `production_batches.production_cost`, `production_batches.energy_efficiency`를 사용해 경계값, 단가, 전체 건수와 안정적으로 정렬된 페이지 조회를 구현한다.
- [ ] T005 [P] [US1] `app/src/app/page.tsx`에 기존 디자인 시스템 링크를 추가한다.
- [ ] T006 [US1] `app/src/app/energy-report/page.tsx`에 기준 안내, 수치, 표, 페이지 이동, 빈 결과와 조회 오류를 [화면 계약](contracts/report.md)대로 구현한다.

## 4. US2 — 배치별 에너지 절감 과제 (P1)

**독립 확인**: 표시된 배치에 과제를 등록하고 수정한 뒤 새로고침해 동일 배치의 최신 기록 한 건과 변경 없는 시정조치를 확인한다.

- [ ] T007 [US2] `app/src/lib/energy-saving-tasks.ts`에서 [data-model.md](data-model.md)의 `energy_saving_tasks.batch_id`, `energy_saving_tasks.task_text`, `energy_saving_tasks.status`로 조회·등록·수정 기능을 구현한다. `app/src/lib/energy-report.ts`와 동일한 기준으로 대상 배치인지 확인하고 DB에서 한 건을 보장한다.
- [ ] T008 [US2] `app/src/app/energy-report/task-actions.ts`에서 [data-model.md](data-model.md)의 `energy_saving_tasks.batch_id`, `energy_saving_tasks.task_text`, `energy_saving_tasks.status` 입력을 검증하고 오류를 안내하며 저장 성공 시 리포트를 갱신한다.
- [ ] T009 [US2] `app/src/app/energy-report/task-form.tsx`에서 공용 양식으로 등록·수정과 진행·오류·성공 표시를 구현한다.
- [ ] T010 [US2] `app/src/lib/energy-report.ts`와 `app/src/app/energy-report/page.tsx`를 연결해 배치별 과제 상태와 등록·수정 버튼을 표시한다.

## 5. 확인 및 전달

- [ ] T011 [P] `docs/ARCHITECTURE.md`, `docs/DOMAIN.md`, `docs/GLOSSARY.md`, `docs/FEATURE_MAP.md`를 실제 동작과 일치시킨다.
- [ ] T012 [P] `specs/003-energy-cost-report/quickstart.md` 절차로 빌드·타입·린트, DB 보존과 초기 적재, 두 화면 폭, 기존 기능과 새 기능을 확인한다.
- [ ] T013 확인된 구현을 커밋·푸시하고 검토용 PR과 `.scratch/handback.md`에 사용 방법을 남긴다.

## 의존성과 구현 순서

준비 → 공통 기반 → US1 → US2 → 확인 및 전달. US1의 조회(T004)와 대시보드 링크(T005)는 따로 진행할 수 있다. US2는 T004의 판정 기준을 재사용하며 양식 연결(T010)은 T006·T009 이후 진행한다. 마무리 문서와 데모 확인은 병행할 수 있다. US1이 첫 동작 확인 지점이며, 요청한 시제품 전달에는 US2까지 포함한다.
