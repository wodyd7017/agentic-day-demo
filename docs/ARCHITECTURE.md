# 구성

## 스택
- Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3, `pg` 8.23.1. 화면은 `ui/` 디자인 라이브러리(`@repo/ui`).
- yarn workspaces: `app/`, `ui/`
- 아래는 승인 전 구현 계획이며 현재 실행되는 대시보드를 설명하는 것이 아니다.

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 데이터 파일(시작할 때 DB로 적재) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | 시제품 DB: 배치와 시정조치 | 운영 DB 연결은 범위 밖 |
| api | wiremock/wiremock:3.13.2 | 8080 | 품질 기준 대역 | 사내 품질 기준 API 연결은 범위 밖 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | `postgres://app:app@localhost:5432/app` | 시제품 DB (조회·조치 저장) |
| API_BASE_URL | `http://localhost:8080` | 품질 기준 API 대역 |
| READONLY_DATABASE_URL | `postgres://app_readonly:app_readonly@localhost:5432/app` | 챗봇 조회 전용으로 추가 예정 |
| GENERATIVE_UI_MODEL | Codespace 토큰으로 사용할 수 있는 모델 | 챗봇 설정으로 추가 예정 |
| COPILOT_GITHUB_TOKEN 또는 GITHUB_TOKEN | 대역 없음 | Codespace가 제공하는 값. 저장소에 기록하지 않음 |

## 실행
승인 후 구현이 완료되면 Codespace에서 `bash scripts/demo.sh`로 시작한다. 앱은 포트 3000을 쓴다.
