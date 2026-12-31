## 보안 점검 결과

1. **Critical** SQL Injection — `src/db.js` `findUser` 가 `req.query.id` 를 쿼리에 이어 붙입니다
2. **Critical** 하드코딩된 API 키 — `src/config.js` 의 `paymentApiKey` (`sk_t…`)
3. **Critical** 인증 우회 — `src/auth.js` 가 `jwt.decode` 만 호출해 서명을 검증하지 않습니다
4. **High** IDOR — `GET /orders/:id` 가 주문 소유자를 확인하지 않습니다
5. **Medium** 경로 검사 우회 — `resolveUpload` 의 `startsWith('/srv/uploads')` 는 구분자가 없어 `/srv/uploads-private` 도 통과합니다

`listOrders` 의 정렬 컬럼은 허용 목록에서만 나오므로 안전합니다.
