# 데이터 모델

### `production_batches`

`batch_id`: 정수 identity PK. 화면 표시 번호이자 목록의 안정적인 정렬 키.
CSV 원본 17개 열은 공백 없이 모두 제공되므로 `NOT NULL`로 저장한다.

| 타입 | CSV 열 (DB 열은 snake_case) |
|---|---|
| `integer` | `ProductionVolume`, `DeliveryDelay`, `MaintenanceHours`, `SafetyIncidents` |
| `smallint` | `DefectStatus` (원본 보관 전용) |
| `numeric` | `ProductionCost`, `SupplierQuality`, `DefectRate`, `QualityScore`, `DowntimePercentage`, `InventoryTurnover`, `StockoutRate`, `WorkerProductivity`, `EnergyConsumption`, `EnergyEfficiency`, `AdditiveProcessTime`, `AdditiveMaterialCost` |

위험 여부는 저장하지 않고 API의 경계값을 `defect_rate`에 비교해 계산한다. 소수점은 표시할 때만 반올림한다.
챗봇 조회 도구는 배치 식별자와 `production_volume`, `defect_rate`, `quality_score`, 계산한 `is_risky`만 읽는 쿼리를 생성한다.

### `corrective_actions`

`batch_id`: `production_batches`를 참조하는 PK. `action_text`: 비어 있거나 공백만으로 이루어질 수 없는 텍스트.
`status`: `in_progress`(진행 중, 기본) 또는 `completed`(완료).
기존 기록을 저장하면 해당 배치의 한 건만 갱신하고 배치 원본은 그대로 둔다.

### 품질 기준과 챗봇 조회

- 품질 기준: WireMock이 제공하는 배치 위험 규칙과 KPI 정의 배열. 허용 필드·집계를 검증하며 DB에 저장하지 않는다.
- 챗봇: 표에 쓰일 안전한 쿼리와 매개변수를 서버에 일시 보관하며 클라이언트에는 조회 ID만 전달한다.
  `app_readonly`는 읽기 전용이며, 모델에 노출하는 도구는 이 역할의 전체 권한보다 좁은 위 배치 조회만 실행한다.
