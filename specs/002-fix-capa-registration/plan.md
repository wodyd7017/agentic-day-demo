# Implementation Plan: 시정조치 등록 오류 수정

**Branch**: `proto/production-quality-dashboard` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

## Summary

Codespace에서 로컬 전달 주소와 프록시의 호스트가 달라 Next.js가 시정조치 조회를 실행하기 전에 차단한다. Codespace 데모에서만 실제 로컬 주소 하나를 허용하는 것으로 수정하고, 같은 전달 경로에서 조회와 저장을 확인한다.

## Technical Context

| 항목 | 계획 |
|---|---|
| 언어와 서비스 | 기존 Next.js 16.5.1, TypeScript, PostgreSQL, WireMock 유지 |
| 대상 | Codespace의 기존 로컬 포트 전달과 브라우저 접속; Codespace 밖의 기본 동작 유지 |
| 변경 범위 | `app/next.config.mjs`의 Server Actions 설정. 등록 폼과 DB는 변경하지 않음 |
| 제약 | 데모 포트의 정확한 `localhost` 호스트와 포트만 허용. 임의 출처와 와일드카드는 허용하지 않음 |
| 검증 | [quickstart.md](quickstart.md)에 따라 재현 경로, 저장과 재조회, 정상 접속, 기존 데모 기능, 빌드·타입·린트를 확인. 새 테스트 모음 없음 |

## Constitution Check

- 승인 전에는 코드 변경 없이 계획만 올린다.
- 기존 Postgres, WireMock 및 디자인 시스템을 유지한다. 외부 서비스, 비밀 값, 화면을 추가하지 않는다.
- 설계 후 재확인: 데이터 적재와 접근 범위, 기존 화면·챗봇 동작에 변경이 없다. 리뷰는 기존 PR에서 진행하고 병합하지 않는다.

## Project Structure

- 문서: 이 디렉터리의 [research.md](research.md), [data-model.md](data-model.md), [화면 계약](contracts/capa.md), [quickstart.md](quickstart.md), `tasks.md`.
- 앱: `app/next.config.mjs`만 수정한다. 기존 `app/src/app/capa-form.tsx`, `app/src/app/capa-actions.ts`, `app/src/lib/corrective-actions.ts`의 역할을 유지한다.
