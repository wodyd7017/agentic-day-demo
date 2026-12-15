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
| 공급사 품질 | 배치에 기록된 공급사 품질 값. 확인된 단위 없음 | `supplier_quality` (`SupplierQuality`) |
| 납기 지연 | 배치에 기록된 납기 지연 값. 확인된 단위 없음 | `delivery_delay` (`DeliveryDelay`) |
| 스코어카드 항목 | 공급사 품질·납기 값을 보여 주는 생산 배치 한 건 | `production_batches` |
| 공급사 개선 요청 | 배치당 한 건 저장하는 내부 요청 내용. 시정조치와 별개 | `supplier_improvement_requests` |
| 생산단가 | 배치 총비용을 생산량으로 나눈 개당 비용. 알려진 통화 단위 없음 | `unit_cost` (조회 시 `production_cost / production_volume`) |
| 에너지 효율 | 배치에 기록된 원본 효율 값. 알려진 표시 단위 없음 | `energy_efficiency` (`EnergyEfficiency`) |
| 저효율 배치 | 에너지 효율 하위 25% 경계값 이하인 배치 | `energy_efficiency`로 조회 시 판정 |
| 에너지 절감 과제 | 저효율 배치에 남기는 과제 내용과 상태. 시정조치와 별도 | `energy_saving_tasks` |
| 원본 분류값 | 판정이나 챗봇에 사용하지 않는 원본 `0`/`1` | `defect_status` (`DefectStatus`) |
| 다운타임 비율 | 배치에서 설비가 멈춘 비율 | `downtime_percentage` (`DowntimePercentage`) |
| 안전사고 건수 | 배치에 기록된 안전사고 수 | `safety_incidents` (`SafetyIncidents`) |
| 설비 점검 티켓 | 배치의 다운타임 또는 안전사고에 한 건씩 남기는 점검 내용 | `equipment_inspection_tickets` |
