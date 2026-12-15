# 용어집

| 용어 | 뜻 | 코드 이름 |
|---|---|---|
| 생산 배치 | 제공된 파일의 한 행 | `production_batches` |
| 생산량 | 배치에서 생산한 수량 | `production_volume` (`ProductionVolume`) |
| 불량률 | 생산품 1,000개당 불량 개수 | `defect_rate` (`DefectRate`) |
| 품질 점수 | 파일에 기록된 배치의 품질 점수 | `quality_score` (`QualityScore`) |
| 위험 배치 | 불량률이 품질 기준 이상인 배치 | `is_risky` (조회 시 계산) |
| KPI | 품질 현황을 요약하는 지표 | `KpiDefinition` |
| 시정조치(CAPA) | 문제 배치에 남기는 조치 내용과 상태 | `corrective_actions` |
| 원본 분류값 | 판정이나 챗봇에 사용하지 않는 원본 `0`/`1` | `defect_status` (`DefectStatus`) |
| 다운타임 비율 | 배치에서 설비가 멈춘 비율 | `downtime_percentage` (`DowntimePercentage`) |
| 안전사고 건수 | 배치에 기록된 안전사고 수 | `safety_incidents` (`SafetyIncidents`) |
| 설비 점검 티켓 | 배치의 다운타임 또는 안전사고에 한 건씩 남기는 점검 내용 | `equipment_inspection_tickets` (계획) |
