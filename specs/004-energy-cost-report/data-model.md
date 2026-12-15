# 데이터 모델

## `production_batches` — 기존

| 필드 | 정의 |
|---|---|
| `production_batches.batch_id` | 정수 기본 키. 원본 CSV의 행 순서로 부여한 배치 번호. |
| `production_batches.production_volume` | 필수 정수. 배치 생산량. |
| `production_batches.production_cost` | 필수 숫자. 리포트에서 배치 총비용으로 해석. |
| `production_batches.energy_efficiency` | 필수 숫자. 원본 척도로 표시하며 이산 하위 25% 경계값 이하를 모두 선택. |

`unit_cost`는 조회에서만 생산량으로 총비용을 나눠 구하며 저장하지 않는다. 생산량이 0이면 계산 불가를 안내한다.

## `energy_saving_tasks` — 신규

| 필드 | 정의 |
|---|---|
| `energy_saving_tasks.batch_id` | `production_batches.batch_id`를 참조하는 정수 기본 키. 배치당 한 건. 등록·수정 시 저효율 배치인지 확인. |
| `energy_saving_tasks.task_text` | 필수 텍스트. 빈 값이나 공백뿐인 값은 저장하지 않는다. |
| `energy_saving_tasks.status` | 필수 텍스트. `in_progress`(진행 중, 기본), `completed`(완료) 중 하나. 등록 후 두 상태 사이 전환 가능. |

과제 없음 → 등록 → 내용·상태 수정. 기존 `corrective_actions`에 쓰지 않고 챗봇으로 과제 내용을 보내지 않는다.
