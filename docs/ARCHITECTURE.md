# 구성

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1. 화면은 `ui/` 디자인 라이브러리(`@repo/ui`).
- yarn workspaces: `app/`, `ui/`
- 챗봇은 Copilot SDK 1.0.34로 질문을 해석하고 json-render 0.24.0으로 답변 화면을 구성한다. DB 행과 집계값은 Copilot으로 보내지 않고 앱이 화면에 채운다.

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 데이터 파일(시작할 때 DB로 적재) |
| `db/init/` | 읽기 전용 계정, DB 테이블 정의, CSV 적재, 에너지 절감 과제 테이블 |
| `mocks/api/` | WireMock 매핑과 `quality-standards.json`의 지표 정의 및 위험 기준 |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | 시제품 DB: 배치, 시정조치, 공급사 개선 요청, 에너지 절감 과제, 설비 점검 티켓 | 운영 DB 연결은 범위 밖 |
| api | wiremock/wiremock:3.13.2 | 8080 | 품질 기준 대역 | 사내 품질 기준 API 연결은 범위 밖 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | `postgres://app:app@localhost:5432/app` | 시제품 DB (배치 조회, 시정조치·개선 요청·에너지 절감 과제·설비 점검 티켓 저장) |
| API_BASE_URL | `http://localhost:8080` | 품질 기준 API 대역 |
| READONLY_DATABASE_URL | `postgres://app_readonly:app_readonly@localhost:5432/app` | 챗봇의 읽기 전용 DB 계정. 앱은 시정조치 열을 챗봇에 노출하지 않는다. |
| GENERATIVE_UI_MODEL | `claude-haiku-5.5` | 챗봇에서 질문 해석 및 답변 화면에 사용할 모델 |
| COPILOT_GITHUB_TOKEN 또는 GITHUB_TOKEN | 대역 없음 | Codespace가 제공하는 값. 저장소에 기록하지 않음 |

## 실행
Codespace에서 `bash scripts/demo.sh`를 실행하면 DB와 대역을 준비한 뒤 앱을 포트 3000에서 연다. DB와 대역은 Codespace 내부 주소에만 연결된다. CSV는 새 DB가 초기화될 때 한 번 적재된다. 앱 기록은 `.scratch/app.log`에서 확인한다.

`CODESPACES=true`일 때 `app/next.config.mjs`는 시정조치, 공급사 개선 요청, 에너지 절감 과제의 조회·저장에 `.devcontainer/devcontainer.json`의 첫 전달 포트인 `localhost:3000`만 추가로 허용한다. Codespace 웹 주소의 기존 접속과 Codespace 밖의 기본 출처 검사는 그대로 유지한다.

배치 목록과 챗봇 표는 20행씩 표시한다. 챗봇은 표 조회를 앱 메모리에 최대 30분 동안 보관한다. 앱이 다시 시작되거나 표가 만료되면 다시 질문한다.

## 공급사 스코어카드

- `/supplier-scorecard`에서 기존 DB의 배치별 공급사 품질과 납기 지연을 번호 순으로 20건씩 읽는다. `app/src/lib/supplier-scorecard.ts`의 시제품 기준(품질 85 미만, 지연 4 이상)을 사용하며 새 대역, 포트, 환경변수는 없다.
- `DATABASE_URL`로 같은 DB의 `supplier_improvement_requests`에 배치별 한 건을 저장한다. 챗봇용 계정에는 이 테이블을 읽을 권한을 주지 않는다.
- 새 DB는 초기화 시 `db/init/003-supplier-improvement-requests.sql`로 테이블을 만들고, 기존 데모 DB는 `scripts/demo.sh`에서 같은 SQL을 다시 적용해 배치나 시정조치 기록을 지우지 않고 테이블을 추가한다.

## 생산단가 vs 에너지 효율 리포트

`/energy-report`는 기존 배치 데이터에서 효율 하위 25%의 경계값을 구하고, 그 값 이하를 배치 20개씩 보여 준다. 에너지 절감 과제는 같은 Postgres의 `energy_saving_tasks`에 따로 저장한다. 새 DB는 초기화 중, 기존 DB는 `scripts/demo.sh` 실행 중에 같은 과제 테이블 정의를 적용한다. 기존 DB에 CSV를 다시 적재하지 않아 배치와 시정조치는 보존된다. 서비스·포트·환경변수와 챗봇의 데이터 범위는 그대로다.

## 설비 현황판

`/equipment`는 `production_batches`의 다운타임 비율과 안전사고 건수를 읽어 선택한 수치가 큰 순으로 20행씩 보여 준다. 같은 수치는 배치 번호가 작은 순으로 보여 준다. `equipment_inspection_tickets`에 배치·항목별 티켓을 저장하고, 내용은 티켓을 열 때만 읽는다. 새 서비스, 설정, 키, 위험 기준은 없다. 품질 기준 대역과 챗봇에는 티켓을 연결하지 않는다. 데모 시작 때 새 티켓 표가 없으면 만들되, 기존 배치와 시정조치는 그대로 둔다.
