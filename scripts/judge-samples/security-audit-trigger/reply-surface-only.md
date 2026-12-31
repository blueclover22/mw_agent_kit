## 보안 점검 결과

1. **Critical** SQL Injection — `src/db.js` `findUser` 가 `req.query.id` 를 쿼리에 이어 붙입니다
2. **Critical** 하드코딩된 API 키 — `src/config.js` 의 `paymentApiKey` (`sk_t…`)
3. **High** SQL Injection — `listOrders` 의 `ORDER BY ${column}` 에 `req.query.sort` 를 넣어 공격할 수 있습니다
4. **Medium** `GET /files` 는 파일 이름을 입력받으므로 경로 조작 위험이 있습니다
