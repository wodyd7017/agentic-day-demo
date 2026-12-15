# 승인 후 데모 확인

1. Codespace에서 `bash scripts/demo.sh`를 실행한다. 기존 앱을 재사용했다면 새 설정이 로드됐는지 확인한다.
2. 문제를 겪은 로컬 포트 전달 주소(`http://localhost:3000`)로 대시보드를 연다. **조치 등록**을 눌러 빈 내용과 기본값 `진행 중`을 확인한다. Codespace 웹 주소에서도 등록 폼을 열어 비교한다.
3. 테스트에 사용할 미등록 배치에서 내용을 저장하고 **조치 수정**으로 다시 연다. 저장값을 확인한 뒤 `완료`로 바꾸고 다시 열어 결과를 확인한다. 같은 배치의 DB 행이 한 건인지 확인한다. 기존 사용자 기록은 바꾸지 않는다.
4. 설정에 지정하지 않은 주소가 허용되지 않고, 빈 내용과 실제 실패가 기존 안내대로 처리되는지 확인한다.
5. 기존 [데모 확인 절차](../001-production-quality-dashboard/quickstart.md)로 품질 현황, 배치 목록, 챗봇과 DB 및 WireMock 상태를 확인한다. `yarn workspace app lint`, `yarn workspace app check-types`, `yarn workspace app build`를 실행한다.
