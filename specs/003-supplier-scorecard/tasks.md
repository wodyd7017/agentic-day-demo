# 작업 목록: 공급사 품질·납기 스코어카드

**입력**: [명세](spec.md), [계획](plan.md), [설계 결정](research.md), [데이터 형태](data-model.md), [화면 계약](contracts/scorecard.md), [직접 확인](quickstart.md)

## 1. 준비

- [X] T001 Q-005 승인 후 작업을 시작하고, `scripts/demo.sh`와 `db/init/002-load.sql`을 기준으로 기존 데모 서비스 및 CSV의 DB 행 수를 확인한다.

## 2. 공통 기반

- [X] T002 `db/init/003-supplier-improvement-requests.sql`에 [데이터 형태](data-model.md)의 `ImprovementRequest.batch_id`, `ImprovementRequest.request_text` 제약을 적용하고, 같은 트랜잭션에서 `app_readonly`의 새 테이블 읽기 권한을 제거한다.
- [X] T003 `scripts/demo.sh`에서 서비스 정상 확인 뒤 `db/init/003-supplier-improvement-requests.sql`을 적용해 기존 볼륨에서도 실패를 숨기거나 DB를 초기화하지 않고 같은 테이블을 준비한다.

## 3. US1 (P1) — 확인이 필요한 항목 찾기

**독립 확인**: 배치 번호 순으로 다음 페이지에 갈 수 있고, 정상·품질 주의·지연 주의·둘 다 주의 네 경우의 표시가 DB 값과 일치한다.

- [X] T004 [US1] `app/src/lib/supplier-scorecard.ts`에서 [데이터 형태](data-model.md)의 `ScorecardBatch.batch_id`, `ScorecardBatch.supplier_quality`, `ScorecardBatch.delivery_delay`, `ScorecardBatch.low_quality`, `ScorecardBatch.long_delay`를 20건씩 조회한다.
- [X] T005 [US1] `app/src/app/supplier-scorecard/page.tsx`에 공유 디자인 컴포넌트로 배치 목록·주의 이유·페이지 이동·빈 목록 및 조회 오류·대시보드 복귀 링크를 구현한다.
- [X] T006 [P] [US1] `app/src/app/page.tsx`에 스코어카드로 가는 공유 링크를 추가한다.

## 4. US2 (P2) — 배치에 개선 요청 남기기

**독립 확인**: 정상 배치와 주의 배치에 각각 저장한 요청이 다시 열리고, 한 건을 수정해도 배치마다 한 행만 남는다. 공백 입력이나 저장 실패는 성공으로 표시하지 않는다.

- [X] T007 [US2] `app/src/lib/supplier-improvement-requests.ts`에서 [데이터 형태](data-model.md)의 `ImprovementRequest.batch_id`와 `ImprovementRequest.request_text`를 배치에 연결해 읽고, 등록·수정하며, 없는 배치와 없는 요청을 구분한다.
- [X] T008 [US2] `app/src/app/supplier-scorecard/actions.ts`에서 [데이터 형태](data-model.md)의 `ImprovementRequest.batch_id`와 `ImprovementRequest.request_text`를 검증하고 조회·저장 오류를 안내한다.
- [X] T009 [US2] `app/src/app/supplier-scorecard/improvement-form.tsx`에 기존 값을 읽어 편집하는 상태 없는 폼을 구현하고 `app/src/app/supplier-scorecard/page.tsx`의 각 배치에서 열 수 있게 한다.

## 5. 마무리

- [X] T010 [P] `docs/FEATURE_MAP.md`, `docs/DOMAIN.md`, `docs/GLOSSARY.md`, `docs/ARCHITECTURE.md`에서 구현된 범위와 실제 저장·실행 방법을 갱신한다.
- [X] T011 `specs/003-supplier-scorecard/quickstart.md`대로 새 화면·요청 저장·기존 화면과 기능·DB 권한·빌드·타입·린트를 확인하고 `.scratch/handback.md`에 전달할 결과를 작성한다.

## 의존성과 구현 순서

- T001 → T002 → T003. T004와 T006은 서로 다른 파일에서 병렬로 할 수 있고 T005는 T004 결과를 연결한다. US1은 요청 테이블에 의존하지 않으므로 먼저 따로 확인할 수 있다.
- T007은 T002~T003 뒤, T008은 T007 뒤, T009는 T008과 US1 화면 뒤에 진행한다. T009의 화면 연결과 T010 문서 정리는 파일을 공유하지 않는다. T011은 양쪽 이야기와 문서 정리가 끝난 뒤 진행한다.
- 먼저 US1의 읽기 화면을 완성하고 US2의 저장을 붙인다. 전달할 시제품에는 두 이야기 모두 포함한다.
