# 데이터 모델

## 생산 배치 (`production_batches`, 기존)

| 필드 | 형식 | 뜻 |
|---|---|---|
| `batch_id` | 정수, 기본키 | 기존 화면과 같은 배치 번호 |
| `downtime_percentage` | 숫자, 필수 | CSV `DowntimePercentage` 값. 변환 없이 정렬 |
| `safety_incidents` | 정수, 필수 | CSV `SafetyIncidents` 값. 0 포함 |

기존 CSV의 3,240개 행과 기존 시정조치 표를 변경하지 않는다.

## 설비 점검 티켓 (`equipment_inspection_tickets`, 신규)

| 필드 | 형식 | 뜻 |
|---|---|---|
| `batch_id` | 정수, 필수, 생산 배치 참조 | 티켓을 남긴 배치 |
| `inspection_type` | 문자열, 필수, `downtime` 또는 `safety` | 다운타임 또는 안전사고 |
| `inspection_text` | 문자열, 필수, 공백만 허용하지 않음 | 점검할 내용 |

`(batch_id, inspection_type)`가 기본키다. 한 배치에 티켓이 없거나 항목별로 한 건씩 있을 수 있다. 상태 필드·수정 흐름은 없다. 기존 챗봇 계정은 이 표를 읽거나 쓸 수 없다.
