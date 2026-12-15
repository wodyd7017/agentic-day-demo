# 화면 및 연동 계약

| 경로 | 입력 | 결과 |
|---|---|---|
| `GET /quality-standards` (WireMock) | 없음 | 검증된 배치 위험 규칙과 지표 정의. 기준을 읽거나 해석할 수 없으면 지표·위험 판정을 사용할 수 없다고 표시한다. |
| `GET /` | `risk=all` 또는 `risk=risky`, `page` (1부터), 생략 시 전체의 첫 페이지 | 지표와 배치 목록 20건, 전체 건수, 조치 열기. 위험 필터를 변경하면 첫 페이지로 간다. |
| CAPA 읽기·저장 (서버) | `batchId`, 저장 시 `actionText`, `status` (신규 기본 `in_progress`) | 해당 배치의 한 건을 가져오거나 등록·수정. 없는 배치, 빈 내용, 지원하지 않는 상태 또는 DB 오류를 알리고 성공으로 표시하지 않는다. |
| `POST /api/chat` | `question`, 선택적 최근 질문 `history` (최대 6개) | 허용한 화면 블록으로 구성된 답변. 숫자는 DB 조회 결과와 연결하고 표는 쿼리 대신 조회 ID를 반환한다. 범위 밖 질문이나 연결 오류에는 숫자를 만들지 않는다. |
| `GET /api/rows?id=…&page=…` | 서버가 발급한 ID, 0부터 시작하는 페이지 | 열·행·전체 건수, 페이지당 20행. 만료/미등록 ID는 404와 다시 질문하라는 안내를 반환한다. |

## 품질 기준 API

`batchRisk`는 `{ field: "defect_rate", operator: "gte", threshold: 4 }`.
`metrics` 각 항목은 `id`, `name`, `aggregation`, `field`(또는 행 수 집계를 위한 `null`), `unit`,
선택적 위험 필터 및 경고 규칙을 가진다. `aggregation`은 `avg`, `count`, `sum`만 허용한다.

| ID | 이름 | 계산 | 단위 | 조건 |
|---|---|---|---|---|
| `batch_count` | 배치 수 | `count` | 배치 | 전체 |
| `total_volume` | 생산량 합계 | `sum(production_volume)` | 개 | 전체 |
| `average_defect_rate` | 배치별 평균 불량률 | `avg(defect_rate)` | 1,000개당 개수 | 평균 ≥ 4일 때 경고 |
| `risky_batch_count` | 위험 배치 수 | `count` | 배치 | `batchRisk`에 맞는 행만 |

위험 배치 필터는 요약 지표 집계 범위를 변경하지 않는다. 배치 위험 경계는 목록·지표·챗봇이 공유한다.

## 챗봇 화면 계약

공용 UI의 `Stack`, `Card`, `Metric`, `Badge`, `Text`, `DataTable`만 렌더링한다.
답변의 언어는 질문에 맞추고 후속 질문은 앞의 조건을 이어받는다.
사용자 질문의 조회 조건은 파라미터 바인딩하며 임의 SQL 입력, 가공되지 않은 모델 응답, 인증값과 CAPA는 브라우저로 보내지 않는다.
