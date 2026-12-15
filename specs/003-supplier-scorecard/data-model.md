# 데이터 형태

## `ScorecardBatch`

기존 `production_batches`에서 읽는 항목이다. 새 배치·공급사 데이터는 만들지 않는다.

| 필드 | 정의 |
|---|---|
| `batch_id` | 기존 양의 정수 기본키. CSV 한 행을 식별한다. |
| `supplier_quality` | 기존 필수 `numeric`. `%`를 붙이지 않는다. |
| `delivery_delay` | 기존 필수 정수. `일`을 붙이지 않는다. |
| `low_quality` | 원본 `supplier_quality < 85`일 때 참인 계산값. |
| `long_delay` | 원본 `delivery_delay >= 4`일 때 참인 계산값. |

## `ImprovementRequest`

기존 배치 하나에 요청이 없거나 하나 있다. 최초 등록은 행을 만들고 수정은 같은 행의 내용을 교체한다. 상태 전환이나 삭제는 제공하지 않는다.

| 필드 | 정의 |
|---|---|
| `batch_id` | 양의 32비트 정수. 새 `supplier_improvement_requests` 테이블의 기본키이며 기존 `production_batches.batch_id`의 외래키다. |
| `request_text` | 필수 텍스트. 앞뒤 공백을 제거한 뒤 비어 있지 않아야 하며 DB도 공백만인 값을 허용하지 않는다. |
