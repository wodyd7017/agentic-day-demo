# 직접 확인하기 (구현 후)

1. Codespace에서 `bash scripts/demo.sh`를 실행한다. `docker compose ps`에서 DB와 WireMock이 정상인지 확인한다. `docker compose exec -T db psql -U app -d app -c 'SELECT count(*) FROM production_batches;'`의 결과를 CSV의 데이터 행 수인 3,240과 비교한다.
2. 전달된 포트 3000의 `/`를 열고 스코어카드로 이동한다. 다음 SQL의 그룹별 첫 배치를 화면에서 찾아 원본 수치, 단위 없음과 주의 이유를 확인한다. 첫 쪽에서 다음 쪽으로 이동하고 1280px와 390px에서 화면·버튼이 가려지지 않는지 확인한다.

   ```sh
   docker compose exec -T db psql -U app -d app -c '
     SELECT DISTINCT ON (supplier_quality < 85, delivery_delay >= 4)
       batch_id, supplier_quality, delivery_delay,
       supplier_quality < 85 AS low_quality, delivery_delay >= 4 AS long_delay
     FROM production_batches ORDER BY low_quality, long_delay, batch_id;'
   ```

3. 정상 배치와 주의 배치 한 건씩 요청을 등록하고, 한 건을 수정한 뒤 새로고침해 다시 연다. `supplier_improvement_requests`를 조회해 해당 배치마다 한 행만 남았는지 확인한다. 공백 입력이 실패할 때 기존 DB 값을 유지하는지 확인한다. DB 처리 오류는 공유 DB에 영향을 주지 않는 별도 검증 환경에서 확인한다.
4. `bash scripts/demo.sh`를 다시 실행해 저장한 기록이 그대로 있는지 확인한다. `app_readonly`에 개선 요청 테이블 읽기 권한이 없는지 확인한다. 기존 요약·위험 목록·시정조치·챗봇(F-01~F-04)을 기존 대역에서 다시 확인한다.
5. `yarn --cwd app lint`, `yarn --cwd app check-types`, `yarn --cwd app build`를 실행한다. 실행 중인 데모와 빌드 출력이 겹치지 않게 순서를 조정하고, 완료 뒤 데모 주소가 응답하는지 확인한다.
